# Project Rules

## Documentation Standards

1.  **Step-by-Step Logic:**
    *   Every major architectural decision or implementation phase must be documented in `TECHNICAL_BIBLE.md` or a dedicated spec file *before* code is written.
    *   The documentation must explain *why* a specific approach was chosen (e.g., "We chose Schema-Per-Tenant because...").

2.  **Code Documentation:**
    *   **Classes/Modules:** Must have a top-level comment block explaining the responsibility of the module.
    *   **Methods/Functions:** Must have JSDoc/Docstring style comments explaining:
        *   `@param` inputs.
        *   `@returns` outputs.
        *   **Driving Logic:** A brief sentence explaining *how* it works (e.g., "Uses a transaction-scoped search_path to ensure isolation").
    *   **Complex Blocks:** Any non-trivial logic (regex, complex SQL queries) must have inline comments explaining the *intent*.

3.  **Process:**
    *   Update `TECHNICAL_BIBLE.md` with "Implementation Notes" after completing a phase if any deviations occurred.
