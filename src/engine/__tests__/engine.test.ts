import { describe, expect, it } from 'vitest';
import { cloneSessions, INITIAL_TIMETABLE } from '../../data/seed';
import type { DisruptionWindow, IncidentRecord } from '../../types/domain';
import { generateAnnouncementsForPlan } from '../announcements';
import { parseIncidentMessage } from '../parser';
import { generateRecoveryPlan } from '../scheduler';
import { validateTimetable } from '../validator';

function makeIncidentFromMessage(
  id: string,
  message: string,
  timetable = INITIAL_TIMETABLE
): IncidentRecord {
  const parsed = parseIncidentMessage(message, timetable);
  if (!parsed.valid || !parsed.resourceType || !parsed.resourceName || parsed.start === undefined || parsed.end === undefined) {
    throw new Error(`Expected valid parse for "${message}"`);
  }
  return {
    id,
    createdAt: new Date().toISOString(),
    rawMessage: message,
    resourceType: parsed.resourceType,
    resourceName: parsed.resourceName,
    start: parsed.start,
    end: parsed.end,
    category: parsed.category,
    reasonSummary: parsed.reasonSummary,
    status: 'pending',
    affectedSessionIds: parsed.affectedSessionIds,
    trace: parsed.trace,
  };
}

describe('ClassRescue Nexus — Core Scheduling & Verification Engine', () => {
  it('validates the baseline sample timetable with zero conflicts', () => {
    const report = validateTimetable(INITIAL_TIMETABLE);
    expect(report.status).toBe('VERIFIED');
    expect(report.teacherClashCount).toBe(0);
    expect(report.classClashCount).toBe(0);
    expect(report.roomClashCount).toBe(0);
    expect(report.availabilityViolationCount).toBe(0);
    expect(report.labViolationCount).toBe(0);
    expect(report.disruptionViolationCount).toBe(0);
  });

  it('detects teacher clash accurately', () => {
    const bad = cloneSessions(INITIAL_TIMETABLE);
    // Double-book Patil into SY-A DBMS Lab at 11-12 while Patil teaches SY-B DSA at 11-12
    const idx = bad.findIndex((s) => s.id === 'sess-sya-dbmslab-11');
    bad[idx].faculty = 'Patil';

    const report = validateTimetable(bad);
    expect(report.status).toBe('CONFLICT');
    expect(report.teacherClashCount).toBeGreaterThanOrEqual(1);
    expect(report.conflicts.some((c) => c.type === 'teacher_clash')).toBe(true);
  });

  it('detects class clash accurately', () => {
    const bad = cloneSessions(INITIAL_TIMETABLE);
    // Move SY-A DSA from 10-11 to 11-12 so SY-A has two sessions at 11-12
    const idx = bad.findIndex((s) => s.id === 'sess-sya-dsa-10');
    bad[idx].start = 11;
    bad[idx].end = 12;

    const report = validateTimetable(bad);
    expect(report.status).toBe('CONFLICT');
    expect(report.classClashCount).toBeGreaterThanOrEqual(1);
    expect(report.conflicts.some((c) => c.type === 'class_clash')).toBe(true);
  });

  it('detects room clash accurately', () => {
    const bad = cloneSessions(INITIAL_TIMETABLE);
    // Put SY-A DBMS Lab in Room 302 at 11-12 where SY-B DSA is already held
    const idx = bad.findIndex((s) => s.id === 'sess-sya-dbmslab-11');
    bad[idx].room = '302';

    const report = validateTimetable(bad);
    expect(report.status).toBe('CONFLICT');
    expect(report.roomClashCount).toBeGreaterThanOrEqual(1);
    expect(report.conflicts.some((c) => c.type === 'room_clash')).toBe(true);
  });

  it('enforces strict lab compatibility (never places a lab in a classroom)', () => {
    const bad = cloneSessions(INITIAL_TIMETABLE);
    const idx = bad.findIndex((s) => s.id === 'sess-sya-dbmslab-11');
    bad[idx].room = '303'; // classroom, not a lab

    const report = validateTimetable(bad);
    expect(report.status).toBe('CONFLICT');
    expect(report.labViolationCount).toBe(1);
    expect(report.conflicts.some((c) => c.type === 'lab_requirement')).toBe(true);
  });

  it('handles Demo Incident 1: "Patil sir is on leave after 11." -> Deshmukh replaces Patil in 302', () => {
    const incident = makeIncidentFromMessage('inc-1', 'Patil sir is on leave after 11.');
    expect(incident.resourceType).toBe('faculty');
    expect(incident.resourceName).toBe('Patil');
    expect(incident.start).toBe(11);
    expect(incident.end).toBe(13);
    expect(incident.affectedSessionIds).toEqual(['sess-syb-dsa-11']);

    const plan = generateRecoveryPlan(incident, INITIAL_TIMETABLE, []);
    expect(plan.canCommit).toBe(true);
    expect(plan.affectedCount).toBe(1);
    expect(plan.resolvedCount).toBe(1);
    expect(plan.validationReport.status).toBe('VERIFIED');

    const proposal = plan.proposals[0];
    expect(proposal.status).toBe('resolved');
    expect(proposal.proposed?.faculty).toBe('Deshmukh');
    expect(proposal.proposed?.room).toBe('302');
    expect(proposal.proposed?.start).toBe(11);
    expect(proposal.proposed?.end).toBe(12);
    expect(proposal.reason).toContain('11-1');

    // Ensure Joshi is also recognized as a feasible alternative
    expect(proposal.alternatives.some((a) => a.faculty === 'Joshi' && a.feasible)).toBe(true);

    // Ensure SY-A DSA at 10-11 remains untouched with Patil
    const syaDsa = plan.proposedTimetable.find((s) => s.id === 'sess-sya-dsa-10');
    expect(syaDsa?.faculty).toBe('Patil');
    expect(syaDsa?.status).toBe('scheduled');

    // Announcements generated correctly
    const announcements = generateAnnouncementsForPlan(incident, plan);
    expect(announcements).toHaveLength(1);
    expect(announcements[0].body).toContain('Deshmukh');
    expect(announcements[0].body).toContain('SY-B');
    expect(announcements[0].body).toContain('DSA');
  });

  it('handles Demo Incident 2 sequentially: "Lab 2 PCs are down today." -> moves DBMS Lab to Lab 1 at 12-1 while keeping Demo 1 intact', () => {
    // Commit Incident 1
    const inc1 = makeIncidentFromMessage('inc-1', 'Patil sir is on leave after 11.');
    const plan1 = generateRecoveryPlan(inc1, INITIAL_TIMETABLE, []);
    const afterInc1 = plan1.proposedTimetable;
    const disruptionsAfterInc1: DisruptionWindow[] = [
      {
        incidentId: inc1.id,
        resourceType: inc1.resourceType,
        resourceName: inc1.resourceName,
        start: inc1.start,
        end: inc1.end,
        category: inc1.category,
        reason: inc1.reasonSummary,
      },
    ];

    // Incident 2
    const inc2 = makeIncidentFromMessage('inc-2', 'Lab 2 PCs are down today.', afterInc1);
    expect(inc2.resourceType).toBe('room');
    expect(inc2.resourceName).toBe('Lab 2');
    expect(inc2.start).toBe(10);
    expect(inc2.end).toBe(13);
    expect(inc2.affectedSessionIds).toEqual(['sess-sya-dbmslab-11']);

    const plan2 = generateRecoveryPlan(inc2, afterInc1, disruptionsAfterInc1);
    expect(plan2.canCommit).toBe(true);
    expect(plan2.resolvedCount).toBe(1);
    expect(plan2.validationReport.status).toBe('VERIFIED');
    expect(plan2.validationReport.totalIssues).toBe(0);

    // SY-A DBMS Lab moved to Lab 1 during 12-1 with Kulkarni
    const dbms = plan2.proposedTimetable.find((s) => s.id === 'sess-sya-dbmslab-11');
    expect(dbms?.room).toBe('Lab 1');
    expect(dbms?.faculty).toBe('Kulkarni');
    expect(dbms?.start).toBe(12);
    expect(dbms?.end).toBe(13);

    // Demo 1's change (SY-B DSA -> Deshmukh in 302 at 11-12) preserved!
    const sybDsa = plan2.proposedTimetable.find((s) => s.id === 'sess-syb-dsa-11');
    expect(sybDsa?.faculty).toBe('Deshmukh');
    expect(sybDsa?.room).toBe('302');
    expect(sybDsa?.start).toBe(11);
    expect(sybDsa?.end).toBe(12);

    // Verify Room 303 was explicitly rejected as non-lab
    const rejected303 = plan2.proposals[0].alternatives.find(
      (a) => a.room === '303' && !a.feasible
    );
    expect(rejected303).toBeDefined();
    expect(
      rejected303?.rejectionReasons.some((r) => r.toLowerCase().includes('classroom'))
    ).toBe(true);
  });

  it('repairs an earlier committed replacement if a later incident invalidates it', () => {
    const inc1 = makeIncidentFromMessage('inc-1', 'Patil sir is on leave after 11.');
    const plan1 = generateRecoveryPlan(inc1, INITIAL_TIMETABLE, []);
    const disruptions1: DisruptionWindow[] = [
      {
        incidentId: inc1.id,
        resourceType: inc1.resourceType,
        resourceName: inc1.resourceName,
        start: inc1.start,
        end: inc1.end,
        category: inc1.category,
        reason: inc1.reasonSummary,
      },
    ];

    // Now Deshmukh is also absent 11-12 — must repair SY-B DSA to Joshi (not back to Patil!)
    const inc2 = makeIncidentFromMessage(
      'inc-2',
      'Deshmukh sir is absent between 11 and 12.',
      plan1.proposedTimetable
    );
    const plan2 = generateRecoveryPlan(inc2, plan1.proposedTimetable, disruptions1);
    expect(plan2.canCommit).toBe(true);
    expect(plan2.repairedPreviousIds).toContain('inc-1');

    const sybDsa = plan2.proposedTimetable.find((s) => s.id === 'sess-syb-dsa-11');
    expect(sybDsa?.faculty).toBe('Joshi');
    expect(sybDsa?.room).toBe('302');
    expect(plan2.validationReport.status).toBe('VERIFIED');
  });

  it('returns NO VALID SOLUTION and blocks atomic commit when both labs are down', () => {
    const inc1 = makeIncidentFromMessage('inc-1', 'Lab 2 computers are down today.');
    const plan1 = generateRecoveryPlan(inc1, INITIAL_TIMETABLE, []);
    expect(plan1.canCommit).toBe(true);

    const disruptions1: DisruptionWindow[] = [
      {
        incidentId: inc1.id,
        resourceType: inc1.resourceType,
        resourceName: inc1.resourceName,
        start: inc1.start,
        end: inc1.end,
        category: inc1.category,
        reason: inc1.reasonSummary,
      },
    ];

    const inc2 = makeIncidentFromMessage(
      'inc-2',
      'Lab 1 computers are down today.',
      plan1.proposedTimetable
    );
    const plan2 = generateRecoveryPlan(inc2, plan1.proposedTimetable, disruptions1);

    expect(plan2.canCommit).toBe(false);
    expect(plan2.unresolvedCount).toBe(1);
    expect(plan2.proposals[0].status).toBe('no_solution');
    expect(plan2.proposals[0].reason).toContain('NO VALID SOLUTION');
    expect(plan2.validationReport.status).toBe('CONFLICT');

    // Atomic immutability: previous committed timetable was NOT mutated in place
    const prevDbms = plan1.proposedTimetable.find((s) => s.id === 'sess-sya-dbmslab-11');
    expect(prevDbms?.room).toBe('Lab 1');
    expect(prevDbms?.status).toBe('modified');
  });

  it('requests clarification for ambiguous or incomplete incident messages without inventing details', () => {
    const missingTime = parseIncidentMessage('Patil sir is unavailable.', INITIAL_TIMETABLE);
    expect(missingTime.valid).toBe(false);
    expect(missingTime.needsClarification).toBe(true);
    expect(missingTime.missingFields).toContain('time');

    const missingResource = parseIncidentMessage('Someone is absent after 11.', INITIAL_TIMETABLE);
    expect(missingResource.valid).toBe(false);
    expect(missingResource.needsClarification).toBe(true);
    expect(missingResource.missingFields).toContain('resource');

    const vague = parseIncidentMessage('There is a problem.', INITIAL_TIMETABLE);
    expect(vague.valid).toBe(false);
    expect(vague.needsClarification).toBe(true);
    expect(vague.clarificationPrompt).toContain('Clarification required');
  });

  it('parses diverse phrasing variations accurately', () => {
    const p1 = parseIncidentMessage("Patil won't be available post 11 AM.", INITIAL_TIMETABLE);
    expect(p1.valid).toBe(true);
    expect(p1.resourceName).toBe('Patil');
    expect(p1.start).toBe(11);
    expect(p1.end).toBe(13);

    const p2 = parseIncidentMessage('Room 303 is unavailable from 12.', INITIAL_TIMETABLE);
    expect(p2.valid).toBe(true);
    expect(p2.resourceType).toBe('room');
    expect(p2.resourceName).toBe('303');
    expect(p2.start).toBe(12);
    expect(p2.end).toBe(13);

    const p3 = parseIncidentMessage('Kulkarni sir is absent between 11 and 12.', INITIAL_TIMETABLE);
    expect(p3.valid).toBe(true);
    expect(p3.resourceType).toBe('faculty');
    expect(p3.resourceName).toBe('Kulkarni');
    expect(p3.start).toBe(11);
    expect(p3.end).toBe(12);
  });

  it('preserves original faculty Kulkarni (never unnecessarily swaps to Deshmukh) when Lab 2 fails standalone', () => {
    const inc = makeIncidentFromMessage('inc-standalone-lab2', 'Lab 2 PCs are down today.');
    const plan = generateRecoveryPlan(inc, INITIAL_TIMETABLE, []);
    expect(plan.canCommit).toBe(true);
    expect(plan.validationReport.status).toBe('VERIFIED');

    const dbms = plan.proposedTimetable.find((s) => s.id === 'sess-sya-dbmslab-11');
    expect(dbms?.faculty).toBe('Kulkarni');
    expect(dbms?.room).toBe('Lab 1');
    expect(dbms?.start).toBe(12);
    expect(dbms?.end).toBe(13);

    // Ensure official Lab 1 was used, NOT illustrative Lab 3
    expect(dbms?.room).not.toBe('Lab 3');
  });

  it('includes illustrative SY-C sessions in conflict validation and supports isolated SY-C recovery', () => {
    // 1. Validator detects a clash on SY-C
    const bad = cloneSessions(INITIAL_TIMETABLE);
    const sycIdx = bad.findIndex((s) => s.id === 'sess-syc-cn-11');
    bad[sycIdx].room = '302'; // Clashes with SY-B DSA at 11-12
    const clashReport = validateTimetable(bad);
    expect(clashReport.status).toBe('CONFLICT');
    expect(clashReport.roomClashCount).toBeGreaterThanOrEqual(1);

    // 2. Illustrative SY-C incident cleanly uses illustrative substitute Rao
    const inc = makeIncidentFromMessage('inc-syc-mehta', 'Mehta is absent after 12.');
    const plan = generateRecoveryPlan(inc, INITIAL_TIMETABLE, []);
    expect(plan.canCommit).toBe(true);
    expect(plan.validationReport.status).toBe('VERIFIED');

    const sycSe = plan.proposedTimetable.find((s) => s.id === 'sess-syc-se-12');
    expect(sycSe?.faculty).toBe('Rao');
    expect(sycSe?.room).toBe('304');
    expect(sycSe?.start).toBe(12);
    expect(sycSe?.end).toBe(13);
  });
});
