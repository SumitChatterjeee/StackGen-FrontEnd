import UserAvatar from "./UserAvatar"
import Avatar from "@mui/material/Avatar"
import { deepPurple } from "@mui/material/colors";
import CodeIcon from '@mui/icons-material/Code';
import FileOpenIcon from '@mui/icons-material/FileOpen';
import PreviewIcon from '@mui/icons-material/Preview';
import { Crown } from "lucide-react";

export default function NavBarMain() {
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    const userName = userData?.name || userData?.username || "User";
    const userPlan = userData?.plan || "Free";

    return (
        <>
            <nav className="flex items-center justify-between px-8 py-4 border-b border-black-800">
                <div className="flex items-center gap-3">
                    <Avatar
                        sx={{
                            bgcolor: deepPurple[500],
                            width: 40,
                            height: 40,
                            fontSize: 16,
                            fontWeight: 600,
                        }}
                    >
                        {userName?.charAt(0).toUpperCase()}
                    </Avatar>
                    <div className="flex items-center gap-2">
                        <Crown size={14} className="text-yellow-500" />
                        <span className="text-gray-300 text-xs font-medium bg-zinc-800 px-2.5 py-0.5 rounded-full">
                            {userPlan}
                        </span>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <CodeIcon className="text-gray-400 hover:text-white cursor-pointer transition-colors" />
                    <FileOpenIcon className="text-gray-400 hover:text-white cursor-pointer transition-colors" />
                    <PreviewIcon className="text-gray-400 hover:text-white cursor-pointer transition-colors" />
                </div>
            </nav>
        </> 
    )
}
