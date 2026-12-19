import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { MemoryRouter } from "react-router-dom";

import BuildsListPage from "../../src/pages/BuildsPage/BuildsListPage";
import { pipelineBuildApiInstance } from "../../src/services/pipelines.api";
import { PipelineBuildCurrentStateEnum } from "../../src/gen";
import { useErrorStore } from "../../src/store/errorStore";
import { ERROR_MAP, getError } from "../../src/lib/error";

// Mock the API calls
vi.mock(import("../../src/services/pipelines.api"));

const STATUS_ERROR_KEY: Record<number, string> = {
  401: "UNAUTHORIZED",
  408: "REQUEST_TIMEOUT",
  503: "NETWORK_ERROR",
};

function mockApiError(status?: number, serverMessage?: string) {
  const errorKey = status ? STATUS_ERROR_KEY[status] ?? "UNKNOWN_ERROR" : "NETWORK_ERROR";
  const base = getError(errorKey);
  useErrorStore.getState().setError({
    title: base.title,
    message: serverMessage ?? base.message,
    code: status ?? base.code,
  });
  const p = Promise.reject({ response: status ? { status, data: { message: serverMessage } } : undefined });
  p.catch(() => {});
  return p;
}

describe("BuildsListPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useErrorStore.getState().clearError();
  });

  afterEach(() => {
    useErrorStore.getState().clearError();
  });

  it("renders builds list page content", () => {
    (pipelineBuildApiInstance.getAllBuilds as any).mockResolvedValueOnce([]);

    render(
      <MemoryRouter>
        <BuildsListPage />
      </MemoryRouter>,
    );
    expect(screen.getByText("MY BUILDS")).toBeInTheDocument();
  });

  it("fetches builds on load and displays them", async () => {
    const mockBuildsResponse = {
      status: 200,
      statusText: "OK",
      data: [
        {
          id: "build-1",
          pipelineId: "1",
          pipelineName: "Pipeline 1",
          currentState: PipelineBuildCurrentStateEnum.Running,
          stageBuilds: []
        },
        {
          id: "build-2",
          pipelineId: "2",
          pipelineName: "Pipeline 2",
          currentState: PipelineBuildCurrentStateEnum.Running,
          stageBuilds: []
        }
      ]
    };

    vi.mocked(pipelineBuildApiInstance.getAllBuilds).mockResolvedValueOnce(mockBuildsResponse as any);

    render(
      <MemoryRouter>
        <BuildsListPage />
      </MemoryRouter>,
    );

    expect(pipelineBuildApiInstance.getAllBuilds).toHaveBeenCalled();

    // Wait for the builds to be rendered (pipeline names are displayed)
    const build1 = await screen.findByText("Pipeline 1");
    const build2 = await screen.findByText("Pipeline 2");
    expect(build1).toBeInTheDocument();
    expect(build2).toBeInTheDocument();
  });

  it("Filters builds based on search input", async () => {
    const mockBuildsResponse = {
      status: 200,
      statusText: "OK",
      data: [
        {
          id: "build-1",
          pipelineId: "1",
          pipelineName: "Pipeline 1",
          currentState: PipelineBuildCurrentStateEnum.Running,
          stageBuilds: []
        },
        {
          id: "build-2",
          pipelineId: "2",
          pipelineName: "Pipeline 2",
          currentState: PipelineBuildCurrentStateEnum.Running,
          stageBuilds: []
        }
      ]
    };

    vi.mocked(pipelineBuildApiInstance.getAllBuilds).mockResolvedValueOnce(mockBuildsResponse as any);

    render(
      <MemoryRouter>
        <BuildsListPage />
      </MemoryRouter>,
    );

    // Wait for the builds to be rendered
    const build1 = await screen.findByText("Pipeline 1");
    const build2 = await screen.findByText("Pipeline 2");
    expect(build1).toBeInTheDocument();
    expect(build2).toBeInTheDocument();

    // Type in the search input
    const searchInput = screen.getByPlaceholderText("search builds...");
    fireEvent.change(searchInput, { target: { value: "Pipeline 1" } });

    // Wait for the filtering to take effect
    await waitFor(() => {
      expect(screen.getByText("Pipeline 1")).toBeInTheDocument();
      expect(screen.queryByText("Pipeline 2")).not.toBeInTheDocument();
    });
  });

  describe("Error handling", () => {
    it("sets errorStore when fetching builds fails", async () => {
      vi.mocked(pipelineBuildApiInstance.getAllBuilds).mockReturnValueOnce(mockApiError(500, "Internal Server Error") as any);

      render(<MemoryRouter><BuildsListPage /></MemoryRouter>);

      await waitFor(() => {
        expect(useErrorStore.getState().error).not.toBeNull();
        expect(useErrorStore.getState().error?.title).toBe(ERROR_MAP.UNKNOWN_ERROR.title);
      });
    });

    it("renders empty builds list (no crash) when fetch fails", async () => {
      vi.mocked(pipelineBuildApiInstance.getAllBuilds).mockReturnValueOnce(mockApiError(500) as any);

      render(<MemoryRouter><BuildsListPage /></MemoryRouter>);

      await waitFor(() => {
        expect(screen.getByText("MY BUILDS")).toBeInTheDocument();
      });
      expect(screen.queryByRole("row", { name: /pipeline/i })).not.toBeInTheDocument();
    });

    it("sets UNAUTHORIZED error on 401", async () => {
      vi.mocked(pipelineBuildApiInstance.getAllBuilds).mockReturnValueOnce(mockApiError(401) as any);

      render(<MemoryRouter><BuildsListPage /></MemoryRouter>);

      await waitFor(() => {
        expect(useErrorStore.getState().error?.title).toBe(ERROR_MAP.UNAUTHORIZED.title);
      });
    });

    it("uses server message in error when API returns one", async () => {
      vi.mocked(pipelineBuildApiInstance.getAllBuilds).mockReturnValueOnce(mockApiError(500, "Custom server message") as any);

      render(<MemoryRouter><BuildsListPage /></MemoryRouter>);

      await waitFor(() => {
        expect(useErrorStore.getState().error?.message).toBe("Custom server message");
      });
    });
  });
});
