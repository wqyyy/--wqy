import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import EnterpriseEvaluation from "./EnterpriseEvaluation";
import { evaluationItems } from "@/data/mockData";
function Location() { return <p data-testid="location">{useLocation().pathname}</p>; }
beforeEach(() => localStorage.clear());
describe("enterprise evaluation cards", () => {
  it("filters names and resets an empty result", () => {
    render(<MemoryRouter><EnterpriseEvaluation /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText("事项名称"), { target: { value: "不存在的事项名称" } });
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(evaluationItems.length);
    fireEvent.click(screen.getByRole("button", { name: "查询" }));
    expect(screen.getByText("暂无符合筛选条件的评优事项")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "重置" }));
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(evaluationItems.length);
  });
  it("reads actual archived progress from the item's cache", () => {
    localStorage.setItem(`enterprise-evaluation-archive:${evaluationItems[0].id}`, JSON.stringify({ criteria: {}, results: [] }));
    render(<MemoryRouter><EnterpriseEvaluation /><Location /></MemoryRouter>);
    expect(screen.getByRole("button", { name: "查看评分详情" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "智能评优" })).toHaveLength(evaluationItems.length - 1);
    fireEvent.click(screen.getByRole("button", { name: "查看评分详情" }));
    expect(screen.getByTestId("location")).toHaveTextContent(`/enterprise-evaluation/${evaluationItems[0].id}`);
    expect(screen.getByLabelText(`${evaluationItems[0].name}流程进度`)).toHaveTextContent("第 4/4 步");
    expect(screen.getByLabelText(`${evaluationItems[0].name}流程进度`)).not.toHaveTextContent("已归档");
  });
  it("preserves item information and opens evaluation from its card action", () => {
    render(<MemoryRouter><EnterpriseEvaluation /><Location /></MemoryRouter>);
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.getAllByText("申报时间")).toHaveLength(evaluationItems.length);
    expect(screen.queryByText("发布时间")).not.toBeInTheDocument();
    expect(screen.queryByText("截止时间")).not.toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(evaluationItems.length);
    expect(screen.getByRole("button", { name: evaluationItems[0].name })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "智能评优" })[0]);
    expect(screen.getByTestId("location")).toHaveTextContent(`/enterprise-evaluation/${evaluationItems[0].id}`);
  });
});
