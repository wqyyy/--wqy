export const EVALUATION_STEPS = ["上传标准", "解析标准", "智能评分", "归档"];
export function readEvaluationProgress(id: string) {
  let progress: Record<string, unknown> = {};
  let archived = false;
  let archive: Record<string, unknown> | null = null;
  try { progress = JSON.parse(localStorage.getItem(`enterprise-evaluation-progress:${id}`) || "null") || {}; } catch { /* Ignore invalid cache. */ }
  try { archive = JSON.parse(localStorage.getItem(`enterprise-evaluation-archive:${id}`) || "null"); archived = Boolean(archive) || progress.archived === true; } catch { archived = progress.archived === true; }
  const timestamps = [progress.updatedAt, archive?.updatedAt].filter((value): value is string => typeof value === "string" && Number.isFinite(Date.parse(value)));
  const updatedAt = timestamps.sort((a, b) => Date.parse(b) - Date.parse(a))[0] ?? null;
  const completed = archived ? 4 : progress.scoringCompleted ? 3 : progress.criteriaConfirmed || progress.scoringInProgress ? 2 : progress.criteriaUploaded ? 1 : 0;
  return { updatedAt, completed, current: Math.min(completed + 1, 4), status: archived ? "已归档" : completed || progress.parsing ? "评优中" : "待评优", label: archived ? "已归档" : progress.scoringCompleted ? "待归档" : EVALUATION_STEPS[Math.min(completed, 3)] };
}
