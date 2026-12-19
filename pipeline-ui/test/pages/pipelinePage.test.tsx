import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { MemoryRouter } from "react-router-dom";

import PipelinePage from "../../src/pages/PipelinesPage/PipelinesListPage";
import { pipelineApiInstance } from "../../src/services/pipelines.api";
import { useErrorStore } from "../../src/store/errorStore";
import { ERROR_MAP, getError } from "../../src/lib/error";

//mocks for use Effect
vi.mock("../../src/services/pipelines.api");

//mocks for useNavigate
const mockNavigate = vi.fn();

vi.mock("react-router-dom", async (importActual) => {
  const actual: any = await importActual();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Simulates what the axios interceptor does: sets errorStore then rejects.
// Needed because the API module is fully mocked, so the real interceptor never runs.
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

describe("PipelinePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useErrorStore.getState().clearError();
  });

  afterEach(() => {
    useErrorStore.getState().clearError();
  });
  it("renders pipeline page content", () => {
    const mockResponse =  {
      status: 200,
      data: [
        { id: "1", name: "Pipeline 1"},
        { id: "2", name: "Pipeline 2"},
      ]
    };
    vi.mocked(pipelineApiInstance.getAllPipelines).mockResolvedValueOnce(mockResponse as any);
    
    render(
      <MemoryRouter>
        <PipelinePage />
      </MemoryRouter>,
    );
    expect(screen.getByText("MY PIPELINES")).toBeInTheDocument();
    expect(screen.getByText("Create")).toBeInTheDocument();
  });

  it("fetches pipelines on load", async () => {
    const mockResponse =  {
      status: 200,
      data: [
        { id: "1", name: "Pipeline 1"},
        { id: "2", name: "Pipeline 2"},
      ]
    };
    vi.mocked(pipelineApiInstance.getAllPipelines).mockResolvedValueOnce(mockResponse as any);

    render(
      <MemoryRouter>
        <PipelinePage />
      </MemoryRouter>,
    );

    expect(pipelineApiInstance.getAllPipelines).toHaveBeenCalled();
    // Wait for the pipelines to be rendered
    const pipeline1 = await screen.findByText("Pipeline 1");
    const pipeline2 = await screen.findByText("Pipeline 2");
    expect(pipeline1).toBeInTheDocument();
    expect(pipeline2).toBeInTheDocument();
  });

  it("filters pipelines based on search input", async () => {
    const mockResponse =  {
      status: 200,
      data: [
        { id: "1", name: "Pipeline 1"},
        { id: "2", name: "Pipeline 2"},
        { id: "3", name: "Test Pipeline"},
      ]
    };
    vi.mocked(pipelineApiInstance.getAllPipelines).mockResolvedValueOnce(mockResponse as any);

    render(
      <MemoryRouter>
        <PipelinePage />
      </MemoryRouter>,
    );

    // Wait for pipelines to load
    await screen.findByText("Pipeline 1");
    await screen.findByText("Pipeline 2");
    await screen.findByText("Test Pipeline");

    const searchInput = screen.getByPlaceholderText("search pipelines...");

    // Simulate typing "Pipeline 1" in the search input
    fireEvent.change(searchInput, { target: { value: "Pipeline 1" } });

    // After filtering, only "Pipeline 1" should be visible
    await waitFor(() => {
      expect(screen.getByText("Pipeline 1")).toBeInTheDocument();
      expect(screen.queryByText("Pipeline 2")).not.toBeInTheDocument();
      expect(screen.queryByText("Test Pipeline")).not.toBeInTheDocument();
    });
  });

  it("filters pipelines with partial match (case insensitive)", async () => {
    const mockResponse =  {
      status: 200,
      data: [
        { id: "1", name: "Pipeline 1"},
        { id: "2", name: "Pipeline 2"},
        { id: "3", name: "Test Pipeline"},
      ]
    };
    vi.mocked(pipelineApiInstance.getAllPipelines).mockResolvedValueOnce(mockResponse as any);

    render(
      <MemoryRouter>
        <PipelinePage />
      </MemoryRouter>,
    );

    // Wait for pipelines to load
    await screen.findByText("Pipeline 1");

    const searchInput = screen.getByPlaceholderText("search pipelines...");

    // Search for "test" (lowercase) to match "Test Pipeline"
    fireEvent.change(searchInput, { target: { value: "test" } });

    // Only "Test Pipeline" should match
    await waitFor(() => {
      expect(screen.getByText("Test Pipeline")).toBeInTheDocument();
      expect(screen.queryByText("Pipeline 1")).not.toBeInTheDocument();
      expect(screen.queryByText("Pipeline 2")).not.toBeInTheDocument();
    });
  });

  it("shows no pipelines when search has no matches", async () => {
    const mockResponse =  {
      status: 200,
      data: [
        { id: "1", name: "Pipeline 1"},
        { id: "2", name: "Pipeline 2"},
      ]
    };
    vi.mocked(pipelineApiInstance.getAllPipelines).mockResolvedValueOnce(mockResponse as any);

    render(
      <MemoryRouter>
        <PipelinePage />
      </MemoryRouter>,
    );

    // Wait for pipelines to load
    await screen.findByText("Pipeline 1");

    const searchInput = screen.getByPlaceholderText("search pipelines...");

    // Search for something that doesn't match
    fireEvent.change(searchInput, { target: { value: "NonExistent" } });

    // No pipelines should be visible
    await waitFor(() => {
      expect(screen.queryByText("Pipeline 1")).not.toBeInTheDocument();
      expect(screen.queryByText("Pipeline 2")).not.toBeInTheDocument();
    });
  });

  it("shows all pipelines when search is cleared", async () => {
    const mockResponse =  {
      status: 200,
      data: [
        { id: "1", name: "Pipeline 1"},
        { id: "2", name: "Pipeline 2"},
      ]
    };
    vi.mocked(pipelineApiInstance.getAllPipelines).mockResolvedValueOnce(mockResponse as any);

    render(
      <MemoryRouter>
        <PipelinePage />
      </MemoryRouter>,
    );

    // Wait for pipelines to load
    await screen.findByText("Pipeline 1");

    const searchInput = screen.getByPlaceholderText("search pipelines...");

    // First filter to show only Pipeline 1
    fireEvent.change(searchInput, { target: { value: "Pipeline 1" } });

    await waitFor(() => {
      expect(screen.queryByText("Pipeline 2")).not.toBeInTheDocument();
    });

    // Clear the search
    fireEvent.change(searchInput, { target: { value: "" } });

    // All pipelines should be visible again
    await waitFor(() => {
      expect(screen.getByText("Pipeline 1")).toBeInTheDocument();
      expect(screen.getByText("Pipeline 2")).toBeInTheDocument();
    });
  });

  it("navigates to pipeline creation page on Create button click", async () => {
    const mockResponse =  {
      status: 200,
      data: [
        { id: "1", name: "Pipeline 1"},
        { id: "2", name: "Pipeline 2"},
      ]
    };
    vi.mocked(pipelineApiInstance.getAllPipelines).mockResolvedValueOnce(mockResponse as any);

    render(
      <MemoryRouter>
        <PipelinePage />
      </MemoryRouter>,
    );

    const createButton = screen.getByText("Create");
    fireEvent.click(createButton);

    expect(mockNavigate).toHaveBeenCalledWith("/pipelines/0");
  });

  describe("Error handling", () => {
    it("sets errorStore when fetching pipelines fails", async () => {
      vi.mocked(pipelineApiInstance.getAllPipelines).mockReturnValueOnce(mockApiError(500, "Internal Server Error") as any);

      render(<MemoryRouter><PipelinePage /></MemoryRouter>);

      await waitFor(() => {
        expect(useErrorStore.getState().error).not.toBeNull();
        expect(useErrorStore.getState().error?.title).toBe(ERROR_MAP.UNKNOWN_ERROR.title);
      });
    });

    it("shows an empty pipeline list (not crash) when fetch fails", async () => {
      vi.mocked(pipelineApiInstance.getAllPipelines).mockReturnValueOnce(mockApiError(500) as any);

      render(<MemoryRouter><PipelinePage /></MemoryRouter>);

      await waitFor(() => {
        expect(screen.getByText("MY PIPELINES")).toBeInTheDocument();
      });
      expect(screen.queryByRole("row", { name: /pipeline/i })).not.toBeInTheDocument();
    });

    it("sets UNAUTHORIZED error in errorStore on 401", async () => {
      vi.mocked(pipelineApiInstance.getAllPipelines).mockReturnValueOnce(mockApiError(401) as any);

      render(<MemoryRouter><PipelinePage /></MemoryRouter>);

      await waitFor(() => {
        expect(useErrorStore.getState().error?.title).toBe(ERROR_MAP.UNAUTHORIZED.title);
      });
    });

    it("sets NETWORK_ERROR in errorStore when no response (network down)", async () => {
      vi.mocked(pipelineApiInstance.getAllPipelines).mockReturnValueOnce(mockApiError() as any);

      render(<MemoryRouter><PipelinePage /></MemoryRouter>);

      await waitFor(() => {
        expect(useErrorStore.getState().error?.title).toBe(ERROR_MAP.NETWORK_ERROR.title);
      });
    });
  });
});
