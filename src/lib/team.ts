// SupaBuyer CRM — In-app team members
// Used by Tasks/Activities/Email modules for assignee selection & avatar resolution.
// Matches the owners list seeded in dashboard API.
export interface TeamMember {
  id: string
  name: string
  role: string
}

export const TEAM_MEMBERS: TeamMember[] = [
  { id: "u1", name: "Sarah Chen", role: "Sales Director" },
  { id: "u2", name: "Marcus Reed", role: "Account Executive" },
  { id: "u3", name: "Priya Patel", role: "Sales Manager" },
  { id: "u4", name: "Diego Torres", role: "SDR Lead" },
  { id: "u5", name: "Aiko Tanaka", role: "Account Manager" },
]

export function teamMemberName(id: string | null | undefined): string {
  if (!id) return "Unassigned"
  return TEAM_MEMBERS.find((m) => m.id === id)?.name || "Unassigned"
}

export function teamMemberById(id: string | null | undefined): TeamMember | null {
  if (!id) return null
  return TEAM_MEMBERS.find((m) => m.id === id) || null
}
