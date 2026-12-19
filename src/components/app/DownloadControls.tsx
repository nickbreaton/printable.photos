import { action, createOptimistic, snapshot } from "solid-js";

import { Download } from "lucide-static";
import { Icon } from "../ui/Icon";
import { Button } from "../ui/Button";
import { bins, paper, project, projectImages } from "../../state";
import { runtime } from "../../runtime";
import { ImageExportService } from "../../services/ImageExportService";
import { PdfExportService } from "../../services/PdfExportService";

function pluralize(count: number, singular: string, plural: string) {
  return count === 1 ? singular : plural;
}

export function DownloadControls() {
  const [downloading, setDownloading] = createOptimistic(false);

  return (
    <div class="contents lg:flex lg:shrink-0 lg:items-center lg:gap-2">
      <span class="col-start-2 row-start-1 text-right text-xs lg:mr-2 lg:text-sm font-medium tabular-nums text-foreground/70">
        {bins.length} {pluralize(bins.length, "page", "pages")} / {projectImages.length}{" "}
        {pluralize(projectImages.length, "photo", "photos")}
      </span>
      <div class="flex gap-1.5 lg:gap-2">
        <Button
          class="max-lg:h-11 max-lg:min-w-0! max-lg:gap-1 max-lg:px-2!"
          type="button"
          variant="secondary"
          disabled={downloading()}
          onClick={action(function* () {
            setDownloading(true);
            yield runtime.runPromise(
              ImageExportService.use((service) =>
                service.exportImageZip({
                  bins: [...bins],
                  paper: paper(),
                  images: [...snapshot(projectImages)],
                  projectName: project().name,
                }),
              ),
            );
          })}
        >
          <Icon icon={Download} class="lg:hidden" />
          <span>
            <span class="max-lg:sr-only">Download </span>Photos
          </span>
        </Button>
        <Button
          class="max-lg:h-11 max-lg:min-w-0! max-lg:gap-1 max-lg:px-2!"
          type="button"
          disabled={downloading()}
          onClick={action(function* () {
            setDownloading(true);
            yield runtime.runPromise(
              PdfExportService.use((service) =>
                service.exportPDF({
                  bins: [...bins],
                  paper: paper(),
                  images: [...snapshot(projectImages)],
                  projectName: project().name,
                }),
              ),
            );
          })}
        >
          <Icon icon={Download} class="lg:hidden" />
          <span>
            <span class="max-lg:sr-only">Download </span>PDF
          </span>
        </Button>
      </div>
    </div>
  );
}
