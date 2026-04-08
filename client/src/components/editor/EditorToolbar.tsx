import { type Editor } from "@tiptap/react";
import { useState } from "react";
import { BRAND } from "@/lib/constants";
import { toEmbeddableImageUrl } from "@/lib/imageUrl";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Code2,
  Minus,
  Link,
  Image as ImageIcon,
} from "lucide-react";

interface EditorToolbarProps {
  editor: Editor | null;
}

// Separator between groups
function Sep() {
  return <div className="w-px h-6 bg-border mx-1" />;
}

// Toolbar button with active state
function ToolBtn({
  onClick,
  active,
  title,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onMouseDown={e => {
        e.preventDefault();
        onClick();
      }}
      title={title}
      className="h-8 min-w-[2rem] px-1.5 rounded text-sm flex items-center justify-center transition-colors"
      style={
        active
          ? { backgroundColor: `${BRAND.gold}26`, color: BRAND.gold }
          : { color: "var(--muted-foreground)" }
      }
    >
      {children}
    </button>
  );
}

export default function EditorToolbar({ editor }: EditorToolbarProps) {
  const [linkUrl, setLinkUrl] = useState("");
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [showImageInput, setShowImageInput] = useState(false);

  if (!editor) return null;

  const setLink = () => {
    if (!linkUrl.trim()) {
      editor.chain().focus().unsetLink().run();
    } else {
      editor.chain().focus().setLink({ href: linkUrl.trim() }).run();
    }
    setLinkUrl("");
    setShowLinkInput(false);
  };

  const insertImage = () => {
    if (imageUrl.trim()) {
      editor
        .chain()
        .focus()
        .setImage({ src: toEmbeddableImageUrl(imageUrl.trim()) })
        .run();
    }
    setImageUrl("");
    setShowImageInput(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-0.5 p-2 border-b border-border bg-background sticky top-14 z-10">
      {/* Text styles */}
      <ToolBtn
        onClick={() => editor.chain().focus().toggleBold().run()}
        active={editor.isActive("bold")}
        title="Bold (Ctrl+B)"
      >
        <Bold className="h-4 w-4" />
      </ToolBtn>
      <ToolBtn
        onClick={() => editor.chain().focus().toggleItalic().run()}
        active={editor.isActive("italic")}
        title="Italic (Ctrl+I)"
      >
        <Italic className="h-4 w-4" />
      </ToolBtn>
      <ToolBtn
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        active={editor.isActive("underline")}
        title="Underline (Ctrl+U)"
      >
        <Underline className="h-4 w-4" />
      </ToolBtn>
      <ToolBtn
        onClick={() => editor.chain().focus().toggleStrike().run()}
        active={editor.isActive("strike")}
        title="Strikethrough"
      >
        <Strikethrough className="h-4 w-4" />
      </ToolBtn>

      <Sep />

      {/* Headings */}
      <ToolBtn
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        active={editor.isActive("heading", { level: 2 })}
        title="Heading 2"
      >
        <span className="font-bold text-xs">H2</span>
      </ToolBtn>
      <ToolBtn
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        active={editor.isActive("heading", { level: 3 })}
        title="Heading 3"
      >
        <span className="font-bold text-xs">H3</span>
      </ToolBtn>
      <ToolBtn
        onClick={() => editor.chain().focus().setParagraph().run()}
        active={editor.isActive("paragraph")}
        title="Paragraph"
      >
        <span className="text-xs font-medium">P</span>
      </ToolBtn>

      <Sep />

      {/* Lists */}
      <ToolBtn
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        active={editor.isActive("bulletList")}
        title="Bullet list"
      >
        <List className="h-4 w-4" />
      </ToolBtn>
      <ToolBtn
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        active={editor.isActive("orderedList")}
        title="Ordered list"
      >
        <ListOrdered className="h-4 w-4" />
      </ToolBtn>

      <Sep />

      {/* Blocks */}
      <ToolBtn
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        active={editor.isActive("blockquote")}
        title="Blockquote"
      >
        <Quote className="h-4 w-4" />
      </ToolBtn>
      <ToolBtn
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        active={editor.isActive("codeBlock")}
        title="Code block"
      >
        <Code2 className="h-4 w-4" />
      </ToolBtn>
      <ToolBtn
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
        active={false}
        title="Horizontal rule"
      >
        <Minus className="h-4 w-4" />
      </ToolBtn>

      <Sep />

      {/* Link insert */}
      <div className="relative">
        <ToolBtn
          onClick={() => {
            setShowLinkInput(v => !v);
            setShowImageInput(false);
          }}
          active={editor.isActive("link") || showLinkInput}
          title="Insert link"
        >
          <Link className="h-4 w-4" />
        </ToolBtn>
        {showLinkInput && (
          <div className="absolute top-9 left-0 z-20 flex items-center gap-1 bg-background border border-border rounded-lg shadow-lg p-2 min-w-[260px]">
            <input
              autoFocus
              type="url"
              value={linkUrl}
              onChange={e => setLinkUrl(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter") setLink();
                if (e.key === "Escape") setShowLinkInput(false);
              }}
              placeholder="https://..."
              className="flex-1 text-sm px-2 py-1 rounded border border-border bg-background focus:outline-none"
            />
            <button
              type="button"
              onClick={setLink}
              className="text-xs px-2 py-1 rounded font-medium text-white"
              style={{ backgroundColor: BRAND.gold }}
            >
              Set
            </button>
            <button
              type="button"
              onClick={() => setShowLinkInput(false)}
              className="text-xs px-2 py-1 rounded border border-border"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Image insert by URL */}
      <div className="relative">
        <ToolBtn
          onClick={() => {
            setShowImageInput(v => !v);
            setShowLinkInput(false);
          }}
          active={showImageInput}
          title="Insert image by URL"
        >
          <ImageIcon className="h-4 w-4" />
        </ToolBtn>
        {showImageInput && (
          <div className="absolute top-9 left-0 z-20 flex items-center gap-1 bg-background border border-border rounded-lg shadow-lg p-2 min-w-[260px]">
            <input
              autoFocus
              type="url"
              value={imageUrl}
              onChange={e => setImageUrl(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter") insertImage();
                if (e.key === "Escape") setShowImageInput(false);
              }}
              placeholder="https://..."
              className="flex-1 text-sm px-2 py-1 rounded border border-border bg-background focus:outline-none"
            />
            <button
              type="button"
              onClick={insertImage}
              className="text-xs px-2 py-1 rounded font-medium text-white"
              style={{ backgroundColor: BRAND.gold }}
            >
              Insert
            </button>
            <button
              type="button"
              onClick={() => setShowImageInput(false)}
              className="text-xs px-2 py-1 rounded border border-border"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
