import UserAvatar from "./UserAvatar"
import Avatar from "@mui/material/Avatar"
import CodeIcon from '@mui/icons-material/Code';
import FileOpenIcon from '@mui/icons-material/FileOpen';
import PreviewIcon from '@mui/icons-material/Preview';
export default function NavBarMain() {
    return (
        <>
            <nav className="flex items-center justify-between px-8 py-4 border-b border-black-800">
               <Avatar></Avatar>
               <CodeIcon></CodeIcon>
                <FileOpenIcon/>
                <PreviewIcon></PreviewIcon>
            </nav>
        </> 
    )
}