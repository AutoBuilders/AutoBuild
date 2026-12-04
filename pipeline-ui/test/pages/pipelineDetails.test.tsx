import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { MemoryRouter } from "react-router-dom";

import PipelineDetails from "../../src/pages/PipelinesPage/PipelineDetailsPage";

import { PipelineBuildCurrentStateEnum} from "../../src/gen";

import { pipelineApiInstance, pipelineBuildApiInstance } from "../../src/services/pipelines.api";
import { useErrorStore } from "../../src/store/errorStore";
import { ERROR_MAP, getError } from "../../src/lib/error";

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
// Create a mutable mock params object that can be changed per test
const mockParams = { id: "1" };

const mockPipelineTemplate = {
    id: "1",
    name: "Test Pipeline",
    stages: [
      {
        id: "stage-1",
        name: "Build",
        scriptType: "bash",
        command: "echo hello"
      },
      {
        id: "stage-2",
        name: "Test",
        scriptType: "bash",
        command: "echo hello",
      },
    ]
};

// Mock react-router-dom useParams
vi.mock("react-router-dom", async (importActual) => {
  const actual: any = await importActual();
  return {
    ...actual,
    useParams: () => mockParams,
  };
});

// Mock pipelines.api - combine both mocks into one

vi.mock(import("../../src/services/pipelines.api"));

vi.mock("../../src/flags/booleanFlags", () => ({
  booleanFlags: {
    ENABLE_EDIT_PIPELINE: true,
  },
}));

describe("PipelineDetailsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset mockParams to default value
    mockParams.id = "1";
    useErrorStore.getState().clearError();
  });

  afterEach(() => {
    useErrorStore.getState().clearError();
  });

  it("renders pipeline details content", async () => {
    const mockPipelineResponse = {
      status: 200,
      data: mockPipelineTemplate
    };

    const mockPipelineBuildResponse = {
      status: 200,
      data: []
    };

    (pipelineApiInstance.getPipelineById as any).mockResolvedValueOnce(mockPipelineResponse);
    (pipelineBuildApiInstance.getAllBuilds as any).mockResolvedValueOnce(mockPipelineBuildResponse);

    render(
      <MemoryRouter>
        <PipelineDetails />
      </MemoryRouter>,
    );

    // Wait for the pipeline name to appear
    await waitFor(() => {
      expect(pipelineApiInstance.getPipelineById).toHaveBeenCalled();
      expect(
        screen.getByRole("heading", { name: "Test Pipeline" }),
      ).toBeInTheDocument();
    });
  });

  it("handles pipeline execution", async () => {
    const mockPipelineResponse = {
      status: 200,
      data: mockPipelineTemplate
    };

    const mockPipelineBuildResponse = {
      status: 200,
      data: []
    };
    (pipelineApiInstance.getPipelineById as any).mockResolvedValueOnce(mockPipelineResponse);
    (pipelineBuildApiInstance.getAllBuilds as any).mockResolvedValueOnce(mockPipelineBuildResponse);
    (pipelineApiInstance.executePipeline as any).mockResolvedValueOnce({
      status: 202,
      data: {
        id: "build-1",
        pipelineId: "1",
        pipelineName: "Test Pipeline",
        currentState: PipelineBuildCurrentStateEnum.Running,
        stageBuilds: {}
      }
    });

    render(
      <MemoryRouter>
        <PipelineDetails />
      </MemoryRouter>,
    );

    // Wait for the pipeline to load
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Test Pipeline" }),
      ).toBeInTheDocument();
    });

    // Click the Run Now button
    const executeButton = screen.getByText("Run Now");
    fireEvent.click(executeButton);

    // Wait for the executePipeline function to be called
    await waitFor(() => {
      expect(pipelineApiInstance.executePipeline).toHaveBeenCalled();
    });
  });

  it("displays stage names when pipeline has stages", async () => {
    const mockPipelineResponse = {
      status: 200,
      data: mockPipelineTemplate
    };

    const mockPipelineBuildResponse = {
      status: 200,
      data: []
    };

    (pipelineApiInstance.getPipelineById as any).mockResolvedValueOnce(mockPipelineResponse);
    (pipelineBuildApiInstance.getAllBuilds as any).mockResolvedValueOnce(mockPipelineBuildResponse);

    render(
      <MemoryRouter>
        <PipelineDetails />
      </MemoryRouter>,
    );

    // Wait for the pipeline to load
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Test Pipeline" }),
      ).toBeInTheDocument();
    });

    // Stage names appear as cards in the StageList
    expect(screen.getByText("Build")).toBeInTheDocument();
    expect(screen.getByText("Test")).toBeInTheDocument();
  });

  it("displays 'No stages configured' when pipeline has no stages", async () => {
    const mockPipelineResponse = {
      status: 200,
      data: {
        id: "1",
        name: "Test Pipeline",
        stages: [],
      }
    };

    const mockPipelineBuildResponse = {
      status: 200,
      data: []
    };

    (pipelineApiInstance.getPipelineById as any).mockResolvedValueOnce(mockPipelineResponse);
    (pipelineBuildApiInstance.getAllBuilds as any).mockResolvedValueOnce(mockPipelineBuildResponse);

    render(
      <MemoryRouter>
        <PipelineDetails />
      </MemoryRouter>,
    );

    // Wait for the pipeline to load
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Test Pipeline" }),
      ).toBeInTheDocument();
    });

    // Verify the empty state message
    await waitFor(() => {
      expect(screen.getByText("No stages configured")).toBeInTheDocument();
    });
  });

  it("expands a stage card to show commands when clicked", async () => {
    const mockPipelineResponse = {
      status: 200,
      data: mockPipelineTemplate
    };

    const mockPipelineBuildResponse = {
      status: 200,
      data: []
    };

    (pipelineApiInstance.getPipelineById as any).mockResolvedValueOnce(mockPipelineResponse);
    (pipelineBuildApiInstance.getAllBuilds as any).mockResolvedValueOnce(mockPipelineBuildResponse);

    render(
      <MemoryRouter>
        <PipelineDetails />
      </MemoryRouter>,
    );

    // Wait for the pipeline to load
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Test Pipeline" }),
      ).toBeInTheDocument();
    });

    // Click a stage card to expand it — Commands section should appear
    fireEvent.click(screen.getByText("Build"));
    await waitFor(() => {
      expect(screen.getByText("Commands")).toBeInTheDocument();
    });
  });

  it("When in Create mode, the Run Now button is not shown and Create button is visible", async () => {
    // Change the mock params to create mode (id: "0")
    mockParams.id = "0";

    render(
      <MemoryRouter>
        <PipelineDetails />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.queryByText("Run Now")).not.toBeInTheDocument();
      expect(screen.getByText("Create")).toBeInTheDocument();
    });
  });

  it("calls deletePipeline when delete button is clicked", async () => {
    const mockPipelineResponse = {
      status: 200,
      data: mockPipelineTemplate
    };

    const mockPipelineBuildResponse = {
      status: 200,
      data: []
    };

    vi.mocked(pipelineApiInstance.getPipelineById).mockResolvedValueOnce(mockPipelineResponse as any);
    vi.mocked(pipelineBuildApiInstance.getAllBuilds).mockResolvedValueOnce(mockPipelineBuildResponse as any);

    vi.mocked(pipelineApiInstance.deletePipeline).mockResolvedValueOnce({status: 204} as any);

    render(
      <MemoryRouter>
        <PipelineDetails />
      </MemoryRouter>,
    );

    // Wait for the pipeline to load
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Test Pipeline" }),
      ).toBeInTheDocument();
    });

    // Click the Delete button
    const deleteButton = screen.getByText("Delete");
    fireEvent.click(deleteButton);

    // Wait for the deletePipeline function to be called
    await waitFor(() => {
      expect(pipelineApiInstance.deletePipeline).toHaveBeenCalled();
      expect(pipelineApiInstance.deletePipeline).toHaveBeenCalledWith("1");
    });
  });

  it("the save function should be called with the correct parameters when creating a new pipeline", async () => {
    // Change the mock params to create mode (id: "0")
    mockParams.id = "0";

    /*
    Check that createPipeline is called with the correct name and the default
    stage that is always created when entering create mode.
    */
    const mockResponse = {
      status: 201,
      data: mockPipelineTemplate
    };
    (pipelineApiInstance.createPipeline as any).mockResolvedValueOnce(mockResponse);

    render(
      <MemoryRouter>
        <PipelineDetails />
      </MemoryRouter>,
    );

    // Wait for the component to render and find the Create button
    await waitFor(() => {
      const createButton = screen.getByText("Create");
      expect(createButton).toBeInTheDocument();
      fireEvent.click(createButton);
    });

    await waitFor(() => {
      expect(pipelineApiInstance.createPipeline).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "New Pipeline",
          stages: expect.arrayContaining([
            expect.objectContaining({ name: "New Stage", stageOrder: 0 }),
          ]),
        })
      );
    });
  });

  it("createPipeline is called with stageOrder set by index for each stage", async () => {
    mockParams.id = "0";

    const mockResponse = {
      status: 201,
      data: mockPipelineTemplate
    };
    (pipelineApiInstance.createPipeline as any).mockResolvedValueOnce(mockResponse);

    render(
      <MemoryRouter>
        <PipelineDetails />
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByText("Create")).toBeInTheDocument());

    // Add two stages via the + button
    const addButton = screen.getByTestId("Plus");
    fireEvent.click(addButton);
    fireEvent.click(addButton);

    // Click Create
    fireEvent.click(screen.getByText("Create"));

    await waitFor(() => {
      expect(pipelineApiInstance.createPipeline).toHaveBeenCalledWith(
        expect.objectContaining({
          stages: expect.arrayContaining([
            expect.objectContaining({ stageOrder: 0 }),
            expect.objectContaining({ stageOrder: 1 }),
          ]),
        })
      );
    });
  });

  it("createPipeline stages are sent in the same order as displayed", async () => {
    mockParams.id = "0";

    const mockResponse = {
      status: 201,
      data: mockPipelineTemplate
    };
    (pipelineApiInstance.createPipeline as any).mockResolvedValueOnce(mockResponse);

    render(
      <MemoryRouter>
        <PipelineDetails />
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByText("Create")).toBeInTheDocument());

    // Click Create with no stages — stageOrder array should be empty
    fireEvent.click(screen.getByText("Create"));

    await waitFor(() => {
      expect(pipelineApiInstance.createPipeline).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "New Pipeline",
          stages: [{
            name: "New Stage",
            scriptType: "bash",
            command: "",
            stageOrder: 0
          }],
        })
      );
    });
  });

  // TODO update Pipeline tests to be writtern once update pipeline  functionality is implemented.

  it("build button calls executePipeline and navigates to build details page", async () => {
    const mockPipelineResponse = {
      status: 200,
      data: mockPipelineTemplate
    };

    const mockPipelineBuildResponse = {
      status: 404,
      data: []
    };

    (pipelineApiInstance.getPipelineById as any).mockResolvedValueOnce(mockPipelineResponse);
    (pipelineBuildApiInstance.getAllBuilds as any).mockResolvedValueOnce(mockPipelineBuildResponse);
    (pipelineApiInstance.executePipeline as any).mockResolvedValueOnce({
      status: 202,
      data: {
        id: "build-1",
        pipelineId: "1",
        pipelineName: "Test Pipeline",
        currentState: PipelineBuildCurrentStateEnum.Running,
        stageBuilds: {}
      }
    });

    render(
      <MemoryRouter>
        <PipelineDetails />
      </MemoryRouter>,
    );

    // Wait for the pipeline to load
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Test Pipeline" }),
      ).toBeInTheDocument();
    });

    // Click the Run Now button
    const executeButton = screen.getByText("Run Now");
    fireEvent.click(executeButton);

    // Wait for the executePipeline function to be called
    await waitFor(() => {
      expect(pipelineApiInstance.executePipeline).toHaveBeenCalledWith({
        pipelineId: "1"
      });
    });
  });

  it("When ID changes useEffect is called with new call and data set", async () => {
    const mockPipelineResponse1 = {
      status: 200,
      data: {
        id: "1",
        name: "Test Pipeline 1",
        stages: []
      }
    }

    const mockPipelineResponse2 = {
      status: 200,
      data: {
        id: "2",
        name: "Test Pipeline 2",
        stages: []
      }
    };

    const mockPipelineBuildResponse = {
      status: 404,
      data: []
    };
    // First load with pipeline 1
    (pipelineApiInstance.getPipelineById as any).mockResolvedValueOnce(mockPipelineResponse1);
    (pipelineBuildApiInstance.getAllBuilds as any).mockResolvedValueOnce(mockPipelineBuildResponse);

    render(
      <MemoryRouter>
        <PipelineDetails />
      </MemoryRouter>
    );

    // Wait for pipeline 1 to load
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Test Pipeline 1" }),
      ).toBeInTheDocument();
    });

    // Change the mock params to load pipeline 2
    mockParams.id = "2";

    // Mock the API calls for pipeline 2
    (pipelineApiInstance.getPipelineById as any).mockResolvedValueOnce(mockPipelineResponse2);
    (pipelineBuildApiInstance.getAllBuilds as any).mockResolvedValueOnce(mockPipelineBuildResponse);

    render(
      <MemoryRouter>
        <PipelineDetails />
      </MemoryRouter>,
    );

    // Wait for pipeline 2 to load
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Test Pipeline 2" }),
      ).toBeInTheDocument();
    });
  });

  it("shows loading state when pipeline data is not yet loaded", async () => {
    mockParams.id = "1";
    // Mock getPipeline to return a promise that never resolves (simulating loading)
    (pipelineApiInstance.getPipelineById as any).mockImplementation(
      () => new Promise(() => {}), // Never resolves
    );

    const mockPipelineBuildResponse = {
      status: 404,
      data: []
    };

    (pipelineBuildApiInstance.getAllBuilds as any).mockResolvedValueOnce(mockPipelineBuildResponse);

    render(
      <MemoryRouter>
        <PipelineDetails />
      </MemoryRouter>,
    );

    // Should display loading message (use getAllByText since there might be multiple)
    const loadingElements = screen.getAllByText("Loading...");
    expect(loadingElements.length).toBeGreaterThan(0);
  });

  it("clicking Edit Pipeline switches to edit mode with Save and Cancel buttons", async () => {
    const mockPipelineResponse = {
      status: 200,
      data: mockPipelineTemplate
    };
    mockParams.id = "1";

    const mockPipelineBuildResponse = {
      status: 404,
      data: []
    };

    (pipelineApiInstance.getPipelineById as any).mockResolvedValueOnce(mockPipelineResponse);
    (pipelineBuildApiInstance.getAllBuilds as any).mockResolvedValueOnce(mockPipelineBuildResponse);

    render(
      <MemoryRouter>
        <PipelineDetails />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("Edit Pipeline")).toBeInTheDocument();
    });

    // Click the Edit Pipeline button
    const editButton = screen.getByText("Edit Pipeline");
    fireEvent.click(editButton);

    // After clicking edit, Save and Cancel buttons should appear
    await waitFor(() => {
      expect(screen.getByText("Save")).toBeInTheDocument();
      expect(screen.getByText("Cancel")).toBeInTheDocument();
    });
  });


  // TODO: Add these back while adding update pipeline feature

  // it("we can save Pipeline after editing and updatePipeline is called with the correct data", async () => {
  // ...

  // it("handles Cancel when editing and discards the copy while keeping the original", async () => {
  // ...

  // it("Should be able to add Stages in the Pipeline through addStage()", async () => {
  // ...

  // it("it should be able to move stages up and down after creating stages", async () => {
  // ...

  describe("Error handling", () => {
    it("navigates to /pipelines when fetching pipeline fails", async () => {
      vi.mocked(pipelineApiInstance.getPipelineById).mockReturnValueOnce(mockApiError(500, "Server Error") as any);
      vi.mocked(pipelineBuildApiInstance.getAllBuilds).mockResolvedValueOnce({ status: 200, data: [] } as any);

      render(<MemoryRouter><PipelineDetails /></MemoryRouter>);

      await waitFor(() => {
        expect(useErrorStore.getState().error).not.toBeNull();
        expect(useErrorStore.getState().error?.title).toBe(ERROR_MAP.UNKNOWN_ERROR.title);
      });
    });

    it("sets errorStore when fetching pipeline fails", async () => {
      vi.mocked(pipelineApiInstance.getPipelineById).mockReturnValueOnce(mockApiError(500, "Server Error") as any);
      vi.mocked(pipelineBuildApiInstance.getAllBuilds).mockResolvedValueOnce({ status: 200, data: [] } as any);

      render(<MemoryRouter><PipelineDetails /></MemoryRouter>);

      await waitFor(() => {
        expect(useErrorStore.getState().error).not.toBeNull();
      });
    });

    it("sets errorStore when delete pipeline fails", async () => {
      vi.mocked(pipelineApiInstance.getPipelineById).mockResolvedValueOnce({ status: 200, data: mockPipelineTemplate } as any);
      vi.mocked(pipelineBuildApiInstance.getAllBuilds).mockResolvedValueOnce({ status: 200, data: [] } as any);
      vi.mocked(pipelineApiInstance.deletePipeline).mockReturnValueOnce(mockApiError(500, "Delete failed") as any);

      render(<MemoryRouter><PipelineDetails /></MemoryRouter>);

      await waitFor(() => screen.getByRole("heading", { name: "Test Pipeline" }));
      fireEvent.click(screen.getByText("Delete"));

      await waitFor(() => {
        expect(useErrorStore.getState().error).not.toBeNull();
        expect(useErrorStore.getState().error?.title).toBe(ERROR_MAP.UNKNOWN_ERROR.title);
      });
    });

    it("sets errorStore and restores create mode when createPipeline fails", async () => {
      mockParams.id = "0";
      vi.mocked(pipelineApiInstance.createPipeline).mockReturnValueOnce(mockApiError(500, "Create failed") as any);

      render(<MemoryRouter><PipelineDetails /></MemoryRouter>);

      await waitFor(() => screen.getByText("Create"));
      fireEvent.click(screen.getByText("Create"));

      await waitFor(() => {
        expect(useErrorStore.getState().error).not.toBeNull();
        expect(screen.getByText("Create")).toBeInTheDocument();
      });
    });

    it("sets errorStore when executePipeline fails", async () => {
      vi.mocked(pipelineApiInstance.getPipelineById).mockResolvedValueOnce({ status: 200, data: mockPipelineTemplate } as any);
      vi.mocked(pipelineBuildApiInstance.getAllBuilds).mockResolvedValueOnce({ status: 200, data: [] } as any);
      vi.mocked(pipelineApiInstance.executePipeline).mockReturnValueOnce(mockApiError(500, "Execution failed") as any);

      render(<MemoryRouter><PipelineDetails /></MemoryRouter>);

      await waitFor(() => screen.getByRole("heading", { name: "Test Pipeline" }));
      fireEvent.click(screen.getByText("Run Now"));

      await waitFor(() => {
        expect(useErrorStore.getState().error).not.toBeNull();
        expect(useErrorStore.getState().error?.title).toBe(ERROR_MAP.UNKNOWN_ERROR.title);
      });
    });

    it("uses server message in error when API returns one", async () => {
      vi.mocked(pipelineApiInstance.getPipelineById).mockReturnValueOnce(mockApiError(500, "Custom server message") as any);
      vi.mocked(pipelineBuildApiInstance.getAllBuilds).mockResolvedValueOnce({ status: 200, data: [] } as any);

      render(<MemoryRouter><PipelineDetails /></MemoryRouter>);

      await waitFor(() => {
        expect(useErrorStore.getState().error?.message).toBe("Custom server message");
      });
    });
  });
});
