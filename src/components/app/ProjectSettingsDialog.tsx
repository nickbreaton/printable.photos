import { createMemo, createSignal, Show } from "solid-js";

import { Button } from "../ui/Button";
import { Dialog } from "../ui/Dialog";
import { FieldLabel } from "../ui/FieldLabel";
import { Icon } from "../ui/Icon";
import { Input } from "../ui/Input";
import { Trash2 } from "lucide-static";
import { createProject, deleteProject, project, projects, renameProject } from "../../state";

export function ProjectSettingsDialog(props: {
  ref: (element: HTMLDialogElement) => void;
  open: boolean;
  mode: "create" | "settings";
  onClose: () => void;
}) {
  const [name, setName] = createSignal(() => (props.mode === "create" ? "" : project().name));
  const canDeleteProject = createMemo(() => projects.length > 1);

  async function saveProjectName() {
    const nextName = name().trim();

    if (!nextName) return;

    if (props.mode === "create") {
      await createProject(nextName);
    } else {
      await renameProject(project().id, nextName);
    }

    props.onClose();
  }

  async function deleteCurrentProject() {
    if (!canDeleteProject()) return;
    if (!window.confirm(`Delete “${project().name}”? This cannot be undone.`)) return;

    await deleteProject(project().id);
    props.onClose();
  }

  return (
    <Dialog ref={props.ref} class="w-[calc(100vw-2.5rem)] max-w-md max-sm:p-4!" onClose={props.onClose}>
      <form
        class="grid min-w-0 gap-4 sm:gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          void saveProjectName();
        }}
      >
        <h2 class="text-xl font-semibold">
          {props.mode === "create" ? "Create project" : "Project settings"}
        </h2>
        <div class="min-w-0 sm:min-h-24">
          <FieldLabel>
            Project name
            <Input
              class="h-11! text-base!"
              value={name()}
              autofocus
              onInput={(event) => setName(event.currentTarget.value)}
            />
          </FieldLabel>
        </div>
        <div class="flex items-center justify-end gap-2 sm:gap-3 max-sm:[&>button]:h-11 max-sm:[&>button]:min-w-0">
          <Show when={props.mode === "settings" && canDeleteProject()}>
            <Button
              type="button"
              variant="secondary"
              class="mr-auto gap-2 max-sm:w-11 max-sm:px-0!"
              aria-label="Delete project"
              onClick={deleteCurrentProject}
            >
              <Icon icon={Trash2} />
              <span class="max-sm:hidden">Delete project</span>
            </Button>
          </Show>
          <Button type="button" variant="secondary" onClick={props.onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!name().trim()}>
            {props.mode === "create" ? "Create" : "Rename"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

