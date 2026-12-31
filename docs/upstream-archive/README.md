# Archived Upstream Deviations

This directory stores full records of custom patches that were removed because an inspected upstream release/commit fully implemented the same behavior.

Use one dated file per review batch: `YYYY-MM.md`. Preserve each original DEV identifier and include:
- the complete original deviation entry;
- the upstream release/tag and exact fixing commit;
- the upstream source and test evidence establishing equivalence;
- the local commit that removed/replaced the custom patch;
- validation results and any remaining caveats.

Do not move a deviation here merely because release notes mention a similar feature. The custom code must actually be removed/replaced and the upstream fix verified first.
