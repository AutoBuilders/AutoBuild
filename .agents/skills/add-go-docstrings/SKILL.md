---
name: add-go-docstrings
description: Add Go doc comments to exported Go symbols. Use when creating or updating exported types, functions, methods, or constant blocks in the AutoBuild executor Go module that lack doc comments.
metadata:
  version: "1.0"
  language: go
---

# Add Go Doc Comments

Prepend a Go-style doc comment (`// SymbolName ...`) directly above any exported Go symbol (type, function, method, or constant block) that lacks one.

## Rules
- **Format:** Start the comment with the exact symbol name (`// SymbolName ...`).
- **Length:** Keep it to one or two sentences covering what the symbol does, plus any notable preconditions or return values.
- **Scope:** Apply to all `.go` files under the AutoBuild executor module.

## Do Not Comment
- Unexported symbols, unless the logic is non-obvious.
- Struct fields (document them in the type-level doc comment instead).
- Generated files.
