import { useEditor, EditorContent, Extension } from "@tiptap/react";
import { Plugin } from "@tiptap/pm/state";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import EditorToolbar from "./EditorToolbar";

interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

/**
 * Intercepts plain-text paste events that contain markdown ## / ### headings
 * and converts them to proper TipTap heading nodes.
 */
const MarkdownPaste = Extension.create({
  name: "markdownPaste",
  addProseMirrorPlugins() {
    const editor = this.editor;
    return [
      new Plugin({
        props: {
          handlePaste(_view, event) {
            const text = event.clipboardData?.getData("text/plain") ?? "";
            // Only intercept if there are markdown headings present
            if (!/(^|\n)#{2,3} /m.test(text)) return false;
            // If pasted content has real HTML, let TipTap handle it
            const html = event.clipboardData?.getData("text/html") ?? "";
            if (html && /<[a-z][\s\S]*>/i.test(html)) return false;

            const converted = text
              .split("\n")
              .map(line => {
                const h3 = line.match(/^### (.+)/);
                if (h3) return `<h3>${h3[1]}</h3>`;
                const h2 = line.match(/^## (.+)/);
                if (h2) return `<h2>${h2[1]}</h2>`;
                if (line.trim() === "---") return `<hr>`;
                if (line.trim()) return `<p>${line}</p>`;
                return "";
              })
              .filter(Boolean)
              .join("");

            editor.commands.insertContent(converted);
            return true;
          },
        },
      }),
    ];
  },
});

export default function RichTextEditor({
  content,
  onChange,
  placeholder = "Start writing...",
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] }, // only H2 and H3
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { rel: "noopener noreferrer" },
      }),
      Image,
      Placeholder.configure({ placeholder }),
      Underline,
      MarkdownPaste,
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-neutral dark:prose-invert max-w-none min-h-[400px] focus:outline-none px-2 py-4 prose-headings:font-bold prose-headings:tracking-tight prose-h2:text-3xl prose-h2:mt-10 prose-h2:mb-4 prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3 prose-p:text-base prose-p:leading-relaxed prose-p:text-foreground prose-p:mb-5",
      },
    },
  });

  return (
    // No overflow-hidden — required for the sticky toolbar to work correctly
    <div className="border border-border rounded-lg">
      <EditorToolbar editor={editor} />
      <div className="px-4 py-2">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
