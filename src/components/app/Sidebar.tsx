import { action, createMemo, createOptimistic, createSignal, For, onCleanup, Show } from "solid-js";
import { Button } from "../ui/Button";
import { ImageUp, SlidersHorizontal } from "lucide-static";

import { Checkbox } from "../ui/Checkbox";
import { FieldLabel } from "../ui/FieldLabel";
import { FileInput } from "../ui/FileInput";
import { Icon } from "../ui/Icon";
import { Input } from "../ui/Input";
import { SectionHeader } from "../ui/SectionHeader";
import { Select } from "../ui/Select";
import { ALL_PAPER_PRESETS, getSelectedPaperPreset, PAPER_PRESETS, type ImageShape } from "../../data";
import { addImages, imageConfig, paper, projectId, setImageConfig, setPaper } from "../../state";

const selectedPaperPreset = createMemo(() => getSelectedPaperPreset(paper()));

export function Sidebar() {
  const [saving, setSaving] = createOptimistic(false);

  const desktop = window.matchMedia("(min-width: 64rem)");
  const [isDesktop, setDesktop] = createSignal(desktop.matches);
  const updateLayout = () => setDesktop(desktop.matches);
  desktop.addEventListener("change", updateLayout);
  onCleanup(() => desktop.removeEventListener("change", updateLayout));

  let sheet!: HTMLDialogElement;
  let dragStart: number | undefined;
  let dragged = false;

  function resetDrag() {
    dragStart = undefined;
    sheet.style.removeProperty("transition");
    sheet.style.removeProperty("transform");
  }

  return (
    <aside class="row-start-3 flex items-center gap-3 border-t px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:row-start-2 lg:w-80 lg:flex-col lg:items-stretch lg:gap-5 lg:overflow-y-auto lg:border-0 lg:p-5 lg:pt-0">
      <Show
        when={isDesktop()}
        fallback={
          <>
            <Button
              type="button"
              variant="secondary"
              class="h-11! flex-1 gap-2"
              aria-haspopup="dialog"
              onClick={() => sheet.showModal()}
            >
              <Icon icon={SlidersHorizontal} />
              Layout
            </Button>
            <dialog
              ref={sheet}
              onClose={resetDrag}
              aria-label="Layout and image options"
              class="layout-sheet fixed inset-x-0 top-auto bottom-0 mx-auto max-h-[85dvh] w-full max-w-xl bg-background text-foreground shadow-xl backdrop:bg-black/40 open:flex open:flex-col"
              onClick={(event) => {
                if (event.target !== sheet) return;
                const bounds = sheet.getBoundingClientRect();
                if (event.clientY < bounds.top || event.clientX < bounds.left || event.clientX > bounds.right) {
                  sheet.close();
                }
              }}
            >
              <button
                type="button"
                aria-label="Close layout"
                onClick={(event) => {
                  if (!dragged || event.detail === 0) sheet.close();
                }}
                class="grid h-12 shrink-0 touch-none cursor-grab place-items-center outline-none focus-visible:[&>span]:bg-foreground/70 active:cursor-grabbing"
                onPointerDown={(event) => {
                  if (!event.isPrimary || event.button !== 0) return;
                  event.currentTarget.setPointerCapture(event.pointerId);
                  dragged = false;
                  dragStart = event.clientY;
                  sheet.style.transition = "none";
                }}
                onPointerMove={(event) => {
                  if (dragStart === undefined || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
                  if (Math.abs(event.clientY - dragStart) > 8) dragged = true;
                  const distance = Math.max(0, event.clientY - dragStart);
                  sheet.style.transform = `translate3d(0, ${distance}px, 0)`;
                }}
                onPointerUp={(event) => {
                  if (dragStart === undefined || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
                  if (event.clientY - dragStart >= 80) sheet.close();
                  resetDrag();
                }}
                onLostPointerCapture={resetDrag}
              >
                <span class="h-1 w-10 rounded-full bg-foreground/20" />
              </button>
              <div class="flex shrink-0 items-center justify-between border-b px-4 pb-2">
                <h2 class="font-semibold">Layout and image options</h2>
                <Button type="button" class="h-11!" onClick={() => sheet.close()}>
                  Done
                </Button>
              </div>
              <div class="flex flex-col gap-5 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <LayoutFields />
              </div>
            </dialog>
          </>
        }
      >
        <div class="border-t" />
        <LayoutFields />
      </Show>
      <div class="min-w-0 flex-1 lg:flex-none lg:border-t lg:pt-5">
        <FileInput
          multiple
          disabled={saving()}
          onChange={action(function* (event) {
            setSaving(true);

            const files = event.target.files;
            if (!files) {
              return;
            }
            yield addImages(files);

            event.target.value = "";
          })}
        >
          Import photos
          <Icon icon={ImageUp} class="ml-2" />
        </FileInput>
      </div>
    </aside>
  );
}

function LayoutFields() {
  return (
    <>
      <fieldset class="grid grid-cols-2 gap-x-3 gap-y-5">
        <SectionHeader class="col-span-2">Page layout</SectionHeader>
        <FieldLabel class="col-span-2">
          Preset
          <Select
            value={selectedPaperPreset()}
            onChange={(event) => {
              const selectedPreset = ALL_PAPER_PRESETS.find((preset) => preset.value === event.target.value);

              if (!selectedPreset) {
                return;
              }

              void setPaper({
                width: selectedPreset.width,
                height: selectedPreset.height,
              });
            }}
          >
            <option value="Custom">Custom</option>
            <For each={Object.entries(PAPER_PRESETS)}>
              {(group) => (
                <optgroup label={group[0]}>
                  <For each={group[1]}>{(preset) => <option value={preset.value}>{preset.label}</option>}</For>
                </optgroup>
              )}
            </For>
          </Select>
        </FieldLabel>
        <FieldLabel>
          Width
          <Input
            type="number"
            inputmode="decimal"
            step={1}
            value={paper().width}
            onChange={(event) => setPaper({ width: event.target.valueAsNumber })}
          />
        </FieldLabel>
        <FieldLabel>
          Height
          <Input
            type="number"
            inputmode="decimal"
            step={1}
            value={paper().height}
            onChange={(event) => setPaper({ height: event.target.valueAsNumber })}
          />
        </FieldLabel>
        <FieldLabel>
          Margin
          <Input
            type="number"
            inputmode="decimal"
            step={0.25}
            value={paper().margin}
            onChange={(event) => setPaper({ margin: event.target.valueAsNumber })}
          />
        </FieldLabel>
        <FieldLabel>
          Gap
          <Input
            type="number"
            inputmode="decimal"
            step={0.25}
            value={paper().gap}
            onChange={(event) => setPaper({ gap: event.target.valueAsNumber })}
          />
        </FieldLabel>
      </fieldset>
      <fieldset class="grid grid-cols-2 gap-x-3 gap-y-5 border-t border-border pt-5">
        <SectionHeader class="col-span-2">Image options</SectionHeader>
        <FieldLabel>
          Crop
          <Select
            value={imageConfig().shape}
            onChange={(event) => setImageConfig({ shape: event.target.value as ImageShape })}
          >
            <option value="original">Original</option>
            <option value="square">Square</option>
          </Select>
        </FieldLabel>
        <FieldLabel>
          Width
          <Input
            type="number"
            inputmode="decimal"
            step={1}
            value={imageConfig().width}
            onChange={(event) => setImageConfig({ width: event.target.valueAsNumber })}
          />
        </FieldLabel>
        <Show when={projectId()} keyed>
          <Checkbox
            class="col-span-2"
            checked={paper().allowRotation}
            description="Photos will only be rotated to reduce total number of pages"
            onChange={(event) => setPaper({ allowRotation: event.target.checked })}
          >
            Allow rotation
          </Checkbox>
        </Show>
      </fieldset>
    </>
  );
}
