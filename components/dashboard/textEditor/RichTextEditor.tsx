"use client";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import {
    Bold,
    Italic,
    Heading2,
    Heading3,
    List,
    ListOrdered,
    Quote,
} from "lucide-react";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { Underline } from "@tiptap/extension-underline";

import { Underline as UnderlineIcon, Highlighter } from "lucide-react";
import { useEffect, useState } from "react";

export default function RichTextEditor({
    value,
    onChange,
}: {
    value: string;
    onChange: (json: string) => void;
}) {
    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit,
            Placeholder.configure({ placeholder: "Rédigez votre article..." }),
            Underline,
            TextStyle,
            Color,
        ],
        content: value ? JSON.parse(value) : "",
        onUpdate: ({ editor }) => {
            onChange(JSON.stringify(editor.getJSON()));
        },
    });

    const [accent, setAccent] = useState("var(--accent)");

    useEffect(() => {
        const resolved = getComputedStyle(document.body)
            .getPropertyValue("--accent")
            .trim();
        if (resolved) setAccent(resolved);
    }, []);

    if (!editor) return null;

    const btn = (active: boolean) =>
        `p-1.5 rounded transition-colors ${
            active ? "bg-primary text-primary-foreground" : "hover:bg-muted"
        }`;

    return (
        <div className="border rounded-md overflow-hidden">
            {/* Toolbar */}
            <div className="flex gap-1 p-2 border-b bg-muted/30 flex-wrap">
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    className={btn(editor.isActive("bold"))}
                >
                    <Bold className="h-4 w-4" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    className={btn(editor.isActive("italic"))}
                >
                    <Italic className="h-4 w-4" />
                </button>
                <div className="w-px bg-border mx-1" />
                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleHeading({ level: 2 }).run()
                    }
                    className={btn(editor.isActive("heading", { level: 2 }))}
                >
                    <Heading2 className="h-4 w-4" />
                </button>
                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleHeading({ level: 3 }).run()
                    }
                    className={btn(editor.isActive("heading", { level: 3 }))}
                >
                    <Heading3 className="h-4 w-4" />
                </button>
                <div className="w-px bg-border mx-1" />
                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleBulletList().run()
                    }
                    className={btn(editor.isActive("bulletList"))}
                >
                    <List className="h-4 w-4" />
                </button>
                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleOrderedList().run()
                    }
                    className={btn(editor.isActive("orderedList"))}
                >
                    <ListOrdered className="h-4 w-4" />
                </button>
                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleBlockquote().run()
                    }
                    className={btn(editor.isActive("blockquote"))}
                >
                    <Quote className="h-4 w-4" />
                </button>
                <div className="w-px bg-border mx-1" />

                {/* Couleur accent */}
                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().setColor("var(--accent)").run()
                    }
                    className={btn(
                        editor.isActive("textStyle", {
                            color: "var(--accent)",
                        })
                    )}
                    title="Couleur accent"
                >
                    <span
                        className="text-xs font-bold"
                        style={{ color: "var(--accent)" }}
                    >
                        A
                    </span>
                </button>

                {/* Souligné couleur accent */}
                <button
                    type="button"
                    onClick={() =>
                        editor
                            .chain()
                            .focus()
                            .toggleUnderline()
                            .setColor("var(--accent)")
                            .run()
                    }
                    className={btn(editor.isActive("underline"))}
                    title="Souligné accent"
                >
                    <UnderlineIcon
                        className="h-4 w-4"
                        style={{ color: "var(--accent)" }}
                    />
                </button>
            </div>
            {/* Éditeur */}
            <EditorContent
                editor={editor}
                className="prose prose-sm max-w-none p-3 min-h-[200px] focus-within:outline-none"
            />
        </div>
    );
}
