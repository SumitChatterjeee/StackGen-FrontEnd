import CodeIcon from '@mui/icons-material/Code';
import FileOpenIcon from '@mui/icons-material/FileOpen';
import PreviewIcon from '@mui/icons-material/Preview';
export default function PreviewPanel() {
  return (
    <div className="h-full w-full bg-zinc-950 flex flex-col">
      {/* Browser Bar */}
      <div className="h-14 bg-zinc-900 border-b border-white-800 flex items-center px-4 text-white flex gap-10">

        <button className='
  border border-zinc-700
  px-2 py-1
  rounded-xl
  hover:bg-zinc-800
  hover:border-violet-500
  transition-colors
  duration-200
'>
        <CodeIcon></CodeIcon>
        </button>
        <button className='
  border border-zinc-700
  px-2 py-1
  rounded-xl
  hover:bg-zinc-800
  hover:border-violet-500
  transition-colors
  duration-200
'>
        <FileOpenIcon/>
        </button>
        <button className='
  border border-zinc-700
  px-2 py-1
  rounded-xl
  hover:bg-zinc-800
  hover:border-violet-500
  transition-colors
  duration-200
'>
        <PreviewIcon/>
        </button>
      </div>

      {/* App Preview */}
      <div className="flex-1 flex items-center justify-center">

        <div className="bg-white shadow-xl rounded-2xl p-10">
          <h1 className="text-4xl font-bold mb-4">
            Hello React
          </h1>

          <p className="text-zinc-500">
            Your generated app preview
          </p>
        </div>

      </div>

    </div>
  );
}