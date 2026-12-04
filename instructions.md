--- ## Additional Recommendation for Claude At the very top of the file add: 

```markdown IMPORTANT Prioritize simulation depth over graphical complexity. Generate clean, modular, maintainable code. 
Avoid monolithic HTML files. Use configuration-driven systems. All balancing values must come from external JSON files. 

The simulation engine must remain independent from the UI. Optimize for extensibility, maintainability, and future patch support.

SAVE COMPATIBILITY REQUIREMENT 
Assume the game will receive years of live updates. 
All persistent data must support schema versioning, JSON-schema validation, and automatic migration. 
No future feature should require an old save file to be manually edited or discarded.