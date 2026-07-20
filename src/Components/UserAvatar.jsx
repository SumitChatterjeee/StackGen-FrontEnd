import Avatar from "@mui/material/Avatar";
import { deepPurple } from "@mui/material/colors";

export default function UserAvatar({ name }) {
  return (
    <Avatar
      sx={{
        bgcolor: deepPurple[500],
        width: 50,
        height: 50,
      }}
    >
      {name?.charAt(0).toUpperCase()}
    </Avatar>
  );
}