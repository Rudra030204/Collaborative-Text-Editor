import Node from "./node.js";

class EditorState {
    constructor() {
        this.head = null;
        this.length = 0;
    }

    insertAt(pos, char) {
        const node = new Node(char);

        if (pos === 0) {
            node.next = this.head;
            this.head = node;
        } else {
            let prev = this.head;
            for (let i = 0; i < pos - 1; i++) {
                prev = prev.next;
            }
            node.next = prev.next;
            prev.next = node;
        }

        this.length++;
    }

    deleteAt(pos) {
        if (pos < 0 || pos >= this.length) return;

        if (pos === 0) {
            this.head = this.head.next;
        } else {
            let prev = this.head;
            for (let i = 0; i < pos - 1; i++) {
                prev = prev.next;
            }
            prev.next = prev.next ? prev.next.next : null;
        }

        this.length--;
    }

    toString() {
        let res = "";
        let cur = this.head;
        while (cur) {
            res += cur.char;
            cur = cur.next;
        }
        return res;
    }
}

export default EditorState;