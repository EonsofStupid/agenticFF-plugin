import {
  App,
  applyDocumentTheme,
  applyHostFonts,
  applyHostStyleVariables,
} from "@modelcontextprotocol/ext-apps";
import type { HostContext, ToolCallArguments, ToolCallResult } from "./types";

export type ToolInputHandler = (params: unknown) => void;
export type ToolResultHandler = (result: ToolCallResult) => void;
export type HostContextHandler = (context: HostContext) => void;

/**
 * Thin Grok Bot MCP App bridge around the official ext-apps App client.
 * Covers ui/initialize, tool-input / tool-result notifications, size-changed,
 * and app-initiated tools/call.
 */
export class McpAppBridge {
  private app: App | null = null;
  private connected = false;
  private resizeObserver: ResizeObserver | null = null;

  onToolInput: ToolInputHandler | null = null;
  onToolResult: ToolResultHandler | null = null;
  onHostContext: HostContextHandler | null = null;
  onError: ((error: unknown) => void) | null = null;

  async connect(options?: {
    name?: string;
    version?: string;
    rootEl?: HTMLElement | null;
  }): Promise<void> {
    if (this.connected) return;

    const instance = new App({
      name: options?.name ?? "agenticff-bot-assignment",
      version: options?.version ?? "0.1.0",
    });

    instance.ontoolinput = (params) => {
      this.onToolInput?.(params);
    };

    instance.ontoolresult = (result) => {
      this.onToolResult?.(result as ToolCallResult);
    };

    instance.onhostcontextchanged = (params) => {
      this.applyHostStyles(params as HostContext);
      this.onHostContext?.(params as HostContext);
    };

    instance.onerror = (error) => {
      this.onError?.(error);
    };

    await instance.connect();
    this.app = instance;
    this.connected = true;

    const hostContext = instance.getHostContext?.() as HostContext | undefined;
    if (hostContext) {
      this.applyHostStyles(hostContext);
      this.onHostContext?.(hostContext);
    }

    this.watchSize(options?.rootEl ?? document.body);
  }

  async callTool(call: ToolCallArguments): Promise<ToolCallResult> {
    if (!this.app) throw new Error("MCP App bridge is not connected");
    const result = await this.app.callServerTool({
      name: call.name,
      arguments: call.arguments ?? {},
    });
    return result as ToolCallResult;
  }

  notifySizeChanged(height?: number, width?: number): void {
    if (!this.app) return;
    const measuredHeight =
      height ??
      Math.ceil(
        Math.max(
          document.documentElement.scrollHeight,
          document.body.scrollHeight,
        ),
      );
    const measuredWidth = width ?? Math.ceil(document.documentElement.clientWidth);

    const maybeApp = this.app as App & {
      sendSizeChanged?: (size: { height: number; width: number }) => Promise<unknown>;
      notifySizeChanged?: (size: { height: number; width: number }) => Promise<unknown>;
    };

    if (typeof maybeApp.sendSizeChanged === "function") {
      void maybeApp.sendSizeChanged({
        height: measuredHeight,
        width: measuredWidth,
      });
      return;
    }
    if (typeof maybeApp.notifySizeChanged === "function") {
      void maybeApp.notifySizeChanged({
        height: measuredHeight,
        width: measuredWidth,
      });
    }
  }

  disconnect(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.app = null;
    this.connected = false;
  }

  private applyHostStyles(context: HostContext): void {
    if (context.theme) {
      applyDocumentTheme(context.theme as Parameters<typeof applyDocumentTheme>[0]);
    }
    if (context.styles?.variables) {
      applyHostStyleVariables(
        context.styles.variables as Parameters<typeof applyHostStyleVariables>[0],
      );
    }
    if (context.styles?.css?.fonts) {
      applyHostFonts(context.styles.css.fonts);
    }
  }

  private watchSize(rootEl: HTMLElement): void {
    this.notifySizeChanged();
    if (typeof ResizeObserver === "undefined") return;
    this.resizeObserver = new ResizeObserver(() => {
      this.notifySizeChanged();
    });
    this.resizeObserver.observe(rootEl);
  }
}

export function createMcpAppBridge(): McpAppBridge {
  return new McpAppBridge();
}
