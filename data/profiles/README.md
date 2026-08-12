# Profile Data

Each faculty profile now lives in its own file inside `data/profiles/`.

## Edit in the website

Open `/admin` to create, edit, and delete profiles directly in the app.

The editor reports its active storage mode at the top of the workspace:

- **Shared Supabase catalog:** profile changes are saved to the configured
  Supabase database, and new profile photos are uploaded to its storage bucket.
- **This-browser workspace:** profile changes and photos are saved only in the
  current browser. They do not sync to other devices.

Admin edits in either mode do not rewrite the TypeScript profile files in this
folder. These files remain the built-in catalog and reset source. If the shared
catalog cannot be loaded, the editor shows the local copy in read-only mode and
disables saving, deleting, resetting, and uploading until the connection is
available again.

## Add a profile

1. Copy one of the existing files in `data/profiles/`.
2. Update the exported object fields.
3. Add the new file to `data/profiles/index.ts`.

## Add a photo

1. Put the image in `public/images/professors/`.
2. Set `image` to a site path like `/images/professors/jane-doe.jpg`.
3. If you leave `image` out, the app will fall back to `/images/professors/placeholder.svg`.

Photos uploaded through `/admin` are stored with the active editor mode instead:
browser uploads may be up to 1 MB, while Supabase uploads may be up to 5 MB.

## Future CSV import

This structure is set up so we can later add a CSV import step that maps rows into the same profile shape. That import flow is not implemented yet.
