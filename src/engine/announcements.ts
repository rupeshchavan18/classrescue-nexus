import type {
  IncidentRecord,
  RecoveryPlan,
  StudentAnnouncement,
} from '../types/domain';
import { formatIntervalShort } from './time';

export function generateAnnouncementsForPlan(
  incident: IncidentRecord,
  plan: RecoveryPlan
): StudentAnnouncement[] {
  const now = new Date().toISOString();
  const announcements: StudentAnnouncement[] = [];

  for (const proposal of plan.proposals) {
    if (proposal.status !== 'resolved' || !proposal.proposed) continue;

    const { original, proposed } = proposal;
    const originalTime = formatIntervalShort(original.start, original.end);
    const newTime = formatIntervalShort(proposed.start, proposed.end);

    const changes: string[] = [];
    if (originalTime !== newTime) {
      changes.push(`Time rescheduled from ${originalTime} to ${newTime}`);
    }
    if (original.faculty !== proposed.faculty) {
      changes.push(`Faculty changed from ${original.faculty} to ${proposed.faculty}`);
    }
    if (original.room !== proposed.room) {
      changes.push(`Venue changed from ${original.room} to ${proposed.room}`);
    }

    const changeLine =
      changes.length > 0 ? changes.join('; ') : 'Confirmed with updated allocation';

    const title = `${original.classGroup} — ${original.subject} Schedule Update`;
    const body = [
      `Dear ${original.classGroup} Students,`,
      ``,
      `Please note an updated schedule for ${original.subject} (originally ${originalTime}):`,
      `• Update: ${changeLine}.`,
      `• Faculty: ${proposed.faculty}`,
      `• Room / Lab: ${proposed.room}`,
      `• Time Slot: ${newTime}`,
      `• Reason: ${incident.reasonSummary}.`,
      ``,
      `Please report directly to ${proposed.room} on time. — Academic Operations Desk (ClassRescue Nexus)`,
    ].join('\n');

    announcements.push({
      id: `ann-${incident.id}-${original.id}`,
      incidentId: incident.id,
      sessionId: original.id,
      createdAt: now,
      classGroup: original.classGroup,
      subject: original.subject,
      originalTime,
      newTime,
      originalFaculty: original.faculty,
      newFaculty: proposed.faculty,
      originalRoom: original.room,
      newRoom: proposed.room,
      reason: incident.reasonSummary,
      title,
      body,
    });
  }

  return announcements;
}
