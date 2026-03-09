import { Navigate } from "react-router-dom";

// EditProfile is now handled by Settings → profile section
const EditProfile = () => <Navigate to="/settings" replace />;

export default EditProfile;
