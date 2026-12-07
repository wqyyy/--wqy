import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowLeft, Award, Star, Building2, CalendarDays, Users, Search, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { readEvaluationProgress } from "@/lib/enterpriseEvaluationProgress";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { evaluationItems } from "@/data/mockData";

const statusColors: Record<string, string> = {
  "评优中": "border-red-200 bg-red-50 text-red-700",
  "待评优": "border-gray-200 bg-gray-50 text-gray-600",
  "已完成": "border-emerald-200 bg-emerald-50 text-emerald-700",
  "已归档": "border-emerald-200 bg-emerald-50 text-emerald-700",
};

export default function EnterpriseEvaluation() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("all");
  const [filters, setFilters] = useState({ keyword: "", status: "all" });
  const [, refresh] = useState(0);
  useEffect(() => {
    const sync = () => refresh(value => value + 1);
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);
    return () => { window.removeEventListener("storage", sync); window.removeEventListener("focus", sync); };
  }, []);
  const items = evaluationItems.map(item => ({ ...item, progress: readEvaluationProgress(item.id) })).filter(item => item.name.toLowerCase().includes(filters.keyword.trim().toLowerCase()) && (filters.status === "all" || item.progress.status === filters.status));
  return <div className="space-y-5 p-4 md:p-6">
    <button type="button" onClick={() => navigate("/dashboard")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />返回政策兑现</button>
    <header className="flex flex-wrap items-center gap-2"><Award className="h-5 w-5 text-primary" /><h1 className="text-lg font-semibold">评优事项列表</h1><span className="text-sm text-muted-foreground">共 {items.length} 项</span></header>
    <form className="flex flex-wrap items-center gap-3" onSubmit={event => { event.preventDefault(); setFilters({ keyword, status }); }}>
      <label className="flex min-w-0 items-center gap-2 text-sm"><span className="shrink-0">事项名称</span><div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input aria-label="事项名称" placeholder="请输入事项名称" value={keyword} onChange={e => setKeyword(e.target.value)} className="w-64 max-w-full pl-9" /></div></label>
      <label className="flex items-center gap-2 text-sm"><span>评优状态</span><Select value={status} onValueChange={setStatus}><SelectTrigger aria-label="评优状态" className="w-36"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">全部状态</SelectItem>{["待评优", "评优中", "已归档"].map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select></label>
      <Button type="button" variant="outline" onClick={() => { setKeyword(""); setStatus("all"); setFilters({ keyword: "", status: "all" }); }}><RotateCcw className="mr-1.5 h-4 w-4" />重置</Button>
      <Button type="submit"><Search className="mr-1.5 h-4 w-4" />查询</Button>
    </form>
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {items.map(item => <Card key={item.id} className="flex min-w-0 flex-col rounded-lg border-border bg-white p-5 shadow-sm transition-colors hover:border-primary/40">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="min-w-0 flex-1 break-words text-base font-semibold leading-6"><button onClick={() => navigate(`/enterprise-evaluation/${item.id}`)} className="text-left hover:text-primary focus-visible:outline-primary">{item.name}</button></h2>
          <Badge variant="outline" className={`shrink-0 ${statusColors[item.progress.status]}`}>{item.progress.status}</Badge>
        </div>
        <dl className="mb-5 grid grid-cols-1 gap-y-3 text-sm [&>div]:min-w-0 [&>div]:flex-wrap [&_dd]:max-w-full">
          <div className="flex items-start gap-2"><Building2 className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" /><dt className="shrink-0 text-muted-foreground">主管部门</dt><dd className="min-w-0 break-words">{item.department}</dd></div>
          <div className="flex items-center gap-2"><Users className="h-4 w-4 shrink-0 text-muted-foreground" /><dt className="text-muted-foreground">申报企业数</dt><dd><strong className="font-semibold tabular-nums text-primary">{item.enterpriseCount}</strong> 家</dd></div>
          <div className="flex items-start gap-2"><CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" /><dt className="shrink-0 text-muted-foreground">申报时间</dt><dd className="min-w-0 break-words tabular-nums">{item.publishedAt || "暂无"} 至 {item.deadline || "暂无"}</dd></div>
          <div className="flex items-start gap-2"><CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" /><dt className="shrink-0 text-muted-foreground">更新时间</dt><dd className="min-w-0 break-words tabular-nums">{item.progress.updatedAt ? new Date(item.progress.updatedAt).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai", hour12: false }) : "暂无"}</dd></div>
        </dl>
        <div className="mb-4 text-xs text-muted-foreground" aria-label={`${item.name}流程进度`}>当前进度：第 {item.progress.current}/4 步</div>
        <footer className="mt-auto flex justify-end border-t pt-3"><Button size="sm" variant="outline" className="gap-1.5 border-primary/30 text-primary" onClick={() => navigate(`/enterprise-evaluation/${item.id}`)}><Star className="h-3.5 w-3.5" />{item.progress.status === "已归档" ? "查看评分详情" : "智能评优"}</Button></footer>
      </Card>)}
    </div>
    {!items.length && <p className="py-12 text-center text-sm text-muted-foreground">暂无符合筛选条件的评优事项</p>}
  </div>;
}
