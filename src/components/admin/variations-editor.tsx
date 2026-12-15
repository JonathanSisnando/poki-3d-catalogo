"use client";

import { useState } from "react";
import { Palette, Plus, Sparkles, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { generateSlug } from "@/lib/slug";
import { inferFilamentHex } from "@/lib/supabase/parsers";
import {
  type ProductVariationGroup,
  type ProductVariationOption,
} from "@/types/catalog";

interface VariationsEditorProps {
  groups: ProductVariationGroup[];
  onChange: (groups: ProductVariationGroup[]) => void;
}

const DEFAULT_FILAMENT_PRESETS: ProductVariationOption[] = [
  { id: "preto-fosco", label: "Preto Fosco", hex: "#2A2623" },
  { id: "branco", label: "Branco", hex: "#F7F3EC" },
  { id: "caramelo", label: "Caramelo", hex: "#9E4F22" },
  { id: "dourado", label: "Dourado", hex: "#EAB128" },
];

export function VariationsEditor({ groups, onChange }: VariationsEditorProps) {
  const [draftLabelByGroup, setDraftLabelByGroup] = useState<
    Record<string, string>
  >({});
  const [draftHexByGroup, setDraftHexByGroup] = useState<
    Record<string, string>
  >({});
  const [useColorByGroup, setUseColorByGroup] = useState<
    Record<string, boolean>
  >({});

  const addGroup = (initialLabel = "Cor do filamento") => {
    const uniqueId = `${generateSlug(initialLabel) || "variacao"}-${Date.now()}`;
    onChange([
      ...groups,
      {
        id: uniqueId,
        label: initialLabel,
        options: [],
      },
    ]);
    if (/cor/i.test(initialLabel)) {
      setUseColorByGroup((prev) => ({ ...prev, [uniqueId]: true }));
    }
  };

  const removeGroup = (groupId: string) => {
    onChange(groups.filter((g) => g.id !== groupId));
  };

  const updateGroupLabel = (groupId: string, label: string) => {
    onChange(
      groups.map((g) => (g.id === groupId ? { ...g, label } : g))
    );
  };

  const addOptionToGroup = (groupId: string) => {
    const rawLabel = (draftLabelByGroup[groupId] ?? "").trim();
    if (!rawLabel) return;

    const targetGroup = groups.find((g) => g.id === groupId);
    if (!targetGroup) return;

    const alreadyExists = targetGroup.options.some(
      (opt) => opt.label.toLowerCase() === rawLabel.toLowerCase()
    );
    if (alreadyExists) {
      setDraftLabelByGroup((prev) => ({ ...prev, [groupId]: "" }));
      return;
    }

    const isColorGroup =
      useColorByGroup[groupId] ?? /cor|filamento/i.test(targetGroup.label);
    const inferred = inferFilamentHex(rawLabel);
    const chosenHex = isColorGroup
      ? draftHexByGroup[groupId] || inferred || "#813410"
      : inferred;

    const newOption: ProductVariationOption = {
      id: `${generateSlug(rawLabel) || "opcao"}-${Date.now().toString(36)}`,
      label: rawLabel,
      ...(chosenHex ? { hex: chosenHex } : {}),
    };

    onChange(
      groups.map((g) =>
        g.id === groupId ? { ...g, options: [...g.options, newOption] } : g
      )
    );

    setDraftLabelByGroup((prev) => ({ ...prev, [groupId]: "" }));
    setDraftHexByGroup((prev) => ({ ...prev, [groupId]: "" }));
  };

  const removeOptionFromGroup = (groupId: string, optionId: string) => {
    onChange(
      groups.map((g) =>
        g.id === groupId
          ? { ...g, options: g.options.filter((opt) => opt.id !== optionId) }
          : g
      )
    );
  };

  const applyColorPresets = (groupId: string) => {
    onChange(
      groups.map((g) => {
        if (g.id !== groupId) return g;
        const existingLower = new Set(
          g.options.map((o) => o.label.toLowerCase())
        );
        const additions = DEFAULT_FILAMENT_PRESETS.filter(
          (preset) => !existingLower.has(preset.label.toLowerCase())
        );
        return {
          ...g,
          options: [...g.options, ...additions],
        };
      })
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label className="block font-display text-sm font-bold text-brand-text">
            Variações de Impressão 3D (JSONB)
          </label>
          <p className="text-[11px] text-brand-textMuted">
            Adicione opções de cor do filamento, tamanho ou acabamento que o
            cliente escolherá antes de colocar na sacola.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            addGroup(groups.length === 0 ? "Cor do filamento" : "Tamanho")
          }
          className="rounded-xl"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Novo atributo</span>
        </Button>
      </div>

      {groups.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-brand-border bg-background/60 px-4 py-5 text-center">
          <p className="text-xs font-semibold text-brand-textMuted">
            Nenhuma variação configurada (o cliente adicionará o item como
            &ldquo;Padrão&rdquo;).
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => addGroup("Cor do filamento")}
            className="rounded-xl"
          >
            <Palette className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Adicionar Cor do filamento</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {groups.map((group) => {
            const draftLabel = draftLabelByGroup[group.id] ?? "";
            const isColorGroup =
              useColorByGroup[group.id] ?? /cor|filamento/i.test(group.label);
            const activeHex =
              draftHexByGroup[group.id] ||
              inferFilamentHex(draftLabel) ||
              "#F69002";

            return (
              <div
                key={group.id}
                className="space-y-3 rounded-2xl border-2 border-brand-cream bg-background/75 p-3.5"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={group.label}
                    onChange={(event) =>
                      updateGroupLabel(group.id, event.target.value)
                    }
                    placeholder="Ex.: Cor do filamento, Tamanho, Acabamento"
                    aria-label="Nome do grupo de variação"
                    className="h-9 flex-1 rounded-xl border border-brand-border bg-card px-3 text-xs font-bold text-brand-text focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-ring/40"
                  />

                  {/cor|filamento/i.test(group.label) && (
                    <button
                      type="button"
                      onClick={() => applyColorPresets(group.id)}
                      title="Adicionar cores padrão (Preto Fosco, Branco, Caramelo, Dourado)"
                      className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-brand-border bg-brand-cream/70 px-2.5 text-[11px] font-bold text-brand-primary transition hover:bg-brand-cream"
                    >
                      <Sparkles className="h-3 w-3 text-brand-cta" aria-hidden="true" />
                      <span className="hidden sm:inline">Cores padrão</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => removeGroup(group.id)}
                    aria-label={`Remover atributo ${group.label}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-brand-textMuted transition hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Lista de opções já adicionadas */}
                {group.options.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {group.options.map((opt) => (
                      <span
                        key={opt.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-card py-1 pl-2.5 pr-1.5 text-xs font-bold text-brand-text shadow-poki-sm"
                      >
                        {opt.hex && (
                          <span
                            aria-hidden="true"
                            className="h-3 w-3 rounded-full border border-brand-text/25"
                            style={{ backgroundColor: opt.hex }}
                          />
                        )}
                        <span>{opt.label}</span>
                        <button
                          type="button"
                          onClick={() => removeOptionFromGroup(group.id, opt.id)}
                          aria-label={`Remover opção ${opt.label}`}
                          className="flex h-5 w-5 items-center justify-center rounded-full text-brand-textMuted transition hover:bg-destructive/15 hover:text-destructive"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Barra de adição rápida de opção */}
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={draftLabel}
                    onChange={(event) =>
                      setDraftLabelByGroup((prev) => ({
                        ...prev,
                        [group.id]: event.target.value,
                      }))
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addOptionToGroup(group.id);
                      }
                    }}
                    placeholder="Nova opção (ex.: Preto Fosco, Médio...)"
                    className="h-9 min-w-[160px] flex-1 rounded-xl border border-brand-border bg-card px-3 text-xs text-brand-text placeholder:text-brand-textMuted/65 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-ring/40"
                  />

                  <label
                    title="Cor visual da amostra"
                    className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-brand-border bg-card px-2 text-[11px] font-bold text-brand-textMuted"
                  >
                    <input
                      type="checkbox"
                      checked={isColorGroup}
                      onChange={(event) =>
                        setUseColorByGroup((prev) => ({
                          ...prev,
                          [group.id]: event.target.checked,
                        }))
                      }
                      className="h-3.5 w-3.5 accent-brand-primary"
                    />
                    <span>Cor</span>
                    {isColorGroup && (
                      <input
                        type="color"
                        value={activeHex}
                        onChange={(event) =>
                          setDraftHexByGroup((prev) => ({
                            ...prev,
                            [group.id]: event.target.value,
                          }))
                        }
                        aria-label="Escolher cor da amostra"
                        className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                      />
                    )}
                  </label>

                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    onClick={() => addOptionToGroup(group.id)}
                    className="h-9 rounded-xl px-3 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Adicionar</span>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Serializa os grupos de variação para o formato JSONB limpo salvo em `products.variations`.
 */
export function serializeVariationsForDb(groups: ProductVariationGroup[]) {
  return groups
    .map((group) => ({
      name: group.label.trim() || "Opções",
      options: group.options
        .filter((opt) => opt.label.trim().length > 0)
        .map((opt) => ({
          label: opt.label.trim(),
          ...(opt.hex ? { hex: opt.hex } : {}),
        })),
    }))
    .filter((group) => group.options.length > 0);
}
