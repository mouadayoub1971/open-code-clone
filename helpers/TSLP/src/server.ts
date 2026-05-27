import { Diagnostic } from "typescript"
import { TextDocument } from "vscode-languageserver-textdocument"
import {createConnection, InitializeResult, ProposedFeatures, TextDocumentChangeEvent, TextDocuments, TextDocumentSyncKind} from "vscode-languageserver/node"
const connection = createConnection(ProposedFeatures.all)
const documents = new TextDocuments(TextDocument)

connection.onInitialize(() : InitializeResult => {
    return {
        capabilities : {
            textDocumentSync : TextDocumentSyncKind.Incremental,
        }
    }
})
documents.onDidChangeContent((change) => {
    validateDocument(change.document)
})

documents.onDidOpen((event) => {
    validateDocument(event.document)
})

function validateDocument(document : TextDocument) {
    const diagnostics : Diagnostic[] = []
    const text = document.getText()
    const lines = text.split("/\r?\n")
    const allowedPrefixes = ["TODO:", "DONE:", "WAITING:"]
    lines.forEach((line, index) => {
        if (line.trim() === "") return
        const isValid = allowedPrefixes.some((prefix) => line.startsWith(prefix))
        if (isValid) return 
        
    })
}