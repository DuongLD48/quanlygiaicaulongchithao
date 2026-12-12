import type { Category, Group, Team } from '../models';

/**
 * Tính mã đội theo bảng (VD: A1, A2, B1, B2...) dựa trên tên bảng và thứ tự đội trong bảng.
 */
export function getTeamGroupCode(
  group: Group,
  team: Team | null,
  fallbackNum: number = 1
): string {
  if (!team) return `?${fallbackNum}`;
  const groupChar = group.name.replace(/^bảng\s*/i, '').trim() || 'A';
  const idx = group.teams.findIndex((t) => t.id === team.id);
  if (idx !== -1) {
    return `${groupChar}${idx + 1}`;
  }
  if (team.seed) {
    return `${groupChar}${team.seed}`;
  }
  const matchCode = team.name.match(/^([A-Za-z]\d+)$/);
  if (matchCode) {
    return matchCode[1];
  }
  return `${groupChar}${fallbackNum}`;
}

/**
 * Tìm mã đội (VD: A1, B2...) của một đội trong phạm vi nội dung thi đấu.
 */
export function getTeamCodeInCategory(category: Category, team: Team | null): string {
  if (!team) return '';
  for (const group of category.groups) {
    if (group.teams.some((t) => t.id === team.id)) {
      return getTeamGroupCode(group, team);
    }
  }
  const matchCode = team.name.match(/^([A-Za-z]\d+)$/);
  return matchCode ? matchCode[1] : '';
}

/**
 * Định dạng nhãn đội trong danh sách chọn (<select>), kèm mã đội (VD: A1 - VĐV 1 / VĐV 2).
 */
export function formatTeamSelectLabel(
  team: Team,
  context?: { category?: Category; group?: Group }
): string {
  const code = context?.group
    ? getTeamGroupCode(context.group, team)
    : context?.category
    ? getTeamCodeInCategory(context.category, team)
    : '';

  const playerNames =
    team.players && team.players.length > 0
      ? team.players.map((p) => p.fullName).filter(Boolean).join(' / ')
      : '';

  const baseName =
    team.name && playerNames && team.name !== playerNames
      ? `${team.name} (${playerNames})`
      : playerNames || team.name;

  return code ? `${code} - ${baseName}` : baseName;
}
