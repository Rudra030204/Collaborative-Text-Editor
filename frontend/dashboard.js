const docList = document.getElementById("docList");
const newBtn = document.getElementById("newDoc");

// Load docs
function loadDocs() {
    docList.innerHTML = "";
    const docs = JSON.parse(localStorage.getItem("docs") || "[]");

    docs.forEach((doc, index) => {
        const div = document.createElement("div");
        div.className = "doc-card";
        div.textContent = doc.name;

        div.onclick = () => {
            localStorage.setItem("currentDoc", index);
            window.location.href = "editor.html";
        };

        docList.appendChild(div);
    });
}

// Create new doc
newBtn.onclick = () => {
    const docs = JSON.parse(localStorage.getItem("docs") || "[]");

    const newDoc = {
        name: "Untitled Doc " + (docs.length + 1),
        content: ""
    };

    docs.push(newDoc);
    localStorage.setItem("docs", JSON.stringify(docs));

    localStorage.setItem("currentDoc", docs.length - 1);

    window.location.href = "editor.html";
};

loadDocs();