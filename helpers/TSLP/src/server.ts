import { TextDocument } from "vscode-languageserver-textdocument"
import {createConnection, Diagnostic, DiagnosticSeverity, InitializeResult, ProposedFeatures, TextDocumentChangeEvent, TextDocuments, TextDocumentSyncKind} from "vscode-languageserver/node"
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
        diagnostics.push({
            severity: DiagnosticSeverity.Error,
            range: {
                start: {
                    line: index,
                    character: 0,
                }, 
            end: {
                line: index,
                character: line.length,
             },
            },
            message: "Line must start with TODO:, DONE:, or WAITING:",
            source: "todo-lsp"
        })
        connection.sendDiagnostics({
            uri: document.uri,
            diagnostics
        })
    })
    documents.listen(connection)
    connection.listen()
}