console.log("🔥 FINAL SCRIPT LOADED");

import EditorState from "./editorstate.js";

// DOM elements
const editor = document.getElementById("editor");
const status = document.getElementById("status");
const typingInfo = document.getElementById("typingInfo");
const cursorInfo = document.getElementById("cursorInfo");
const title = document.getElementById("docTitle");

// WebSocket
const socket = new WebSocket("ws://127.0.0.1:3000");

// Editor state
const editorState = new EditorState();
let isRemote = false;
let lastText = "";

// User identity
const clientId = Math.random().toString(36).substring(2);
const userName = "User-" + Math.floor(Math.random() * 100);
const userColor = `hsl(${Math.random() * 360}, 70%, 60%)`;

// 📄 DOCUMENT SYSTEM
const docs = JSON.parse(localStorage.getItem("docs") || "[]");
const currentIndex = localStorage.getItem("currentDoc");
const doc = docs[currentIndex];

// Set title
if (doc) {
    title.textContent = doc.name;
}

// Load existing content
if (doc && doc.content) {
    for (let i = 0; i < doc.content.length; i++) {
        editorState.insertAt(i, doc.content[i]);
    }
    editor.value = doc.content;
    lastText = doc.content;
}

// 🔗 CONNECTION
socket.onopen = () => {
    console.log("✅ Connected to backend");
    status.textContent = "🟢 Connected";
};

socket.onerror = (err) => {
    console.log("❌ WebSocket error:", err);
    status.textContent = "❌ Error";
};

socket.onclose = () => {
    console.log("⚠️ Connection closed");
    status.textContent = "🔴 Disconnected";
};

// 📥 RECEIVE DATA
socket.onmessage = (event) => {
    const op = JSON.parse(event.data);

    // Ignore own messages
    if (op.clientId === clientId) return;

    // ✍️ Typing indicator
    if (op.type === "typing") {
        typingInfo.innerHTML = `<span style="color:${op.color}">${op.name}</span> is typing...`;
        setTimeout(() => typingInfo.innerHTML = "", 1000);
        return;
    }

    // 👀 Cursor tracking
    if (op.type === "cursor") {
        cursorInfo.innerHTML = `<span style="color:${op.color}">${op.name}</span> cursor at position ${op.pos}`;
        return;
    }

    isRemote = true;

    if (op.type === "insert") {
        editorState.insertAt(op.pos, op.char);
    } 
    else if (op.type === "delete") {
        editorState.deleteAt(op.pos);
    }

    editor.value = editorState.toString();
    lastText = editor.value;

    isRemote = false;
};

// ⌨️ INPUT HANDLER
editor.addEventListener("input", () => {
    if (isRemote) return;

    const newText = editor.value;
    const cursor = editor.selectionStart;

    let op;

    if (newText.length > lastText.length) {
        const char = newText[cursor - 1];

        op = {
            type: "insert",
            pos: cursor - 1,
            char,
            clientId,
            name: userName,
            color: userColor
        };

        editorState.insertAt(op.pos, op.char);

    } else {
        op = {
            type: "delete",
            pos: cursor,
            clientId,
            name: userName,
            color: userColor
        };

        editorState.deleteAt(op.pos);
    }

    // 💾 SAVE DOCUMENT
    docs[currentIndex].content = editorState.toString();
    localStorage.setItem("docs", JSON.stringify(docs));

    // ✍️ typing signal
    socket.send(JSON.stringify({
        type: "typing",
        clientId,
        name: userName,
        color: userColor
    }));

    // 👀 cursor signal
    socket.send(JSON.stringify({
        type: "cursor",
        pos: cursor,
        clientId,
        name: userName,
        color: userColor
    }));

    // 📤 send operation
    socket.send(JSON.stringify(op));

    lastText = editorState.toString();
});