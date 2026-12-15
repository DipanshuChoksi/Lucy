import React from "react";
import { Cpu } from "lucide-react";
import { ModelUsageItem } from "../types";

interface ModelUsageCardProps {
  usage: ModelUsageItem[];
}

export const ModelUsageCard: React.FC<ModelUsageCardProps> = ({ usage }) => {
  const totalTokens = usage.reduce((sum, item) => sum + item.totalTokens, 0);

  return (
    <div className="bg-surface-1 border border-hairline rounded-lg p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-4 h-4 text-primary" aria-hidden="true" />
          <h2 className="text-title text-ink">Model Usage</h2>
        </div>
        <span className="text-caption text-ink-muted">
          Total: {totalTokens.toLocaleString()} tokens
        </span>
      </div>

      {usage.length === 0 ? (
        <p className="text-body-sm text-ink-subtle">
          No token usage recorded yet. Usage will appear here after generating notes.
        </p>
      ) : (
        <div className="space-y-2.5">
          {usage.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between bg-surface-2 border border-hairline rounded-md px-3.5 py-2.5 text-body-sm"
            >
              <span className="font-mono text-ink">{item.modelName}</span>
              <div className="flex items-center gap-4 text-caption text-ink-muted">
                <span>In: {item.promptTokens.toLocaleString()}</span>
                <span>Out: {item.completionTokens.toLocaleString()}</span>
                <span className="text-ink font-medium">
                  {item.totalTokens.toLocaleString()} total
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
