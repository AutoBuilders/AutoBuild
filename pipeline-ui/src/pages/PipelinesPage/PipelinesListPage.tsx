import { useEffect, useState } from "react";
import { SearchBar } from "../../components/common/searchBar";
import { Button } from "../../components/ui/button";
import { pipelineApiInstance } from "../../services/pipelines.api";
import type { Pipeline } from '../../gen/api';
import NavBar from "../../components/common/navBar";
import { useNavigate } from "react-router-dom";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "../../components/ui/table";
import Breadcrumb from "../../components/common/breadcrumb";
import ErrorDialog from "../../components/common/errorDialogComponent";
import { set } from "date-fns";

/**
 * This page includes the Pipelines List page.
 * It displays a list of pipelines and allows the user to search for pipelines by name.
 */

export default function PipelinePage() {

  const [search, setSearch] = useState("");
  const [data, setData] = useState<Pipeline[]>([]);
  const [error, setError] = useState(false)
  const [errorMessage, setErrorMessage] = useState("");

  const filtered = data.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  const navigate = useNavigate();

  // TODO: check call is happening twice
  useEffect(() => {
    async function fetchData() {
      const { status, data, } = await pipelineApiInstance.getAllPipelines();

      if (status == 200) {
        console.error("[Error]: operation failed: fetching pipelines");
        console.error(data);
        setErrorMessage("Failed to fetch pipelines. Please try again later.");
        setError(true);
      }
      // setError(true);
      // setErrorMessage("Just Testing Error Dialog");

      const pipelines = data;
      setData(pipelines);
    }
    fetchData();
  }, []);

  function onCreate(): void {
    navigate("/pipelines/0");
  }

  return (
    <>
      <NavBar></NavBar>
      {/* Error dialog — opens automatically when not logged in */}
      <ErrorDialog
        open={error}
        onOpenChange={setError}
        title="Something went wrong"
        message={errorMessage}
      />
      <div className="min-h-screen flex justify-center">
        <div className="w-full max-w-[80%] p-20 text-center">
          <Breadcrumb crumbs={[{ label: "Home", route: "/" }, { label: "Pipelines" }]} />
          <h1 className="text-2xl font-bold text-left">MY PIPELINES</h1>
          <h3 className="text-md font-light text-left">Manage your CI/CD Pipelines</h3>

          <div className="flex justify-between items-center mt-10">
            <SearchBar page="pipelines" value={search} onChange={setSearch} />

            <Button
              variant="outline"
              className="rounded-half px-8 py-2 text-sm font-medium text-white-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              onClick={onCreate}
            >
              Create
            </Button>
          </div>

          {/* Using the common table template and passing the values */}
          <div className="mt-6 shadow-lg rounded-xl overflow-hidden bg-white">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-200">
                  <TableHead className="w-[80%] font-semibold">Name</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filtered.map((p) => (
                  <TableRow
                    onClick={() => {
                      navigate(`/pipelines/${p.id}`);
                    }}
                    className="hover:cursor-pointer"
                  >
                    <TableCell className="text-left">{p.name}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </>
  );
}
