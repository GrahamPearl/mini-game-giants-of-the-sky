# Save Versioning & Migration System

## Purpose

Save files must remain compatible between game updates.

The game should support:

- Forward-compatible schema evolution
- Automatic save migration
- Version validation
- Safe rollback protection

---

# Save File Header

Every save file must contain version metadata.

## Schema

```json
{
  "saveVersion": "1.0.0",
  "gameVersion": "1.0.0",
  "createdAt": "1930-06-01",
  "lastModified": "1930-07-15"
}

