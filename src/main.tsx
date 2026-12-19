import { render } from "@solidjs/web";
import { Loading } from "solid-js";
import { FileSpreadsheet } from "lucide-static";

import "./style.css";
import { Fonts } from "./components/ui/Fonts";
import { Icon } from "./components/ui/Icon";
import { DownloadControls } from "./components/app/DownloadControls";
import { HeaderProjectDropdown } from "./components/app/HeaderProjectDropdown";
import { Pages } from "./components/app/Pages";
import { Sidebar } from "./components/app/Sidebar";
import { WebMcpTools } from "./webmcp";

function App() {
  return (
    <Loading>
      <Fonts />
      <WebMcpTools />
      <header class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-y-2 px-3 py-2 lg:col-span-2 lg:grid-cols-subgrid lg:px-5 lg:py-3">
        <span class="font-semibold tracking-tight lg:text-lg flex gap-2 items-center">
          <Icon icon={FileSpreadsheet} class="scale-150" />
          printable.photos
        </span>
        <div class="contents lg:flex lg:min-w-0 lg:items-center lg:justify-between lg:gap-3">
          <HeaderProjectDropdown />
          <DownloadControls />
        </div>
      </header>
      <Sidebar />
      <main class="row-start-2 h-full contain-size bg-muted lg:col-start-2 lg:border-l border-t border-foreground/13 inset-shadow-xs/[3%] ">
        <Pages />
      </main>
    </Loading>
  );
}

render(() => <App />, document.getElementById("root")!);
