import { RouterProvider } from "react-router-dom";
import { router } from "./router/router";
import { AuthProvider } from "./auth/authContext";
import ErrorDialog from "./components/common/errorDialogComponent";

function App() {

  return (
    <AuthProvider>
      <RouterProvider router={router} />
      <ErrorDialog />
    </AuthProvider>
  );
}

export default App;
