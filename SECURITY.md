# Security Policy

## Supported deployment

The public website is a static GitHub Pages site. The admin page writes to this public repository through GitHub's API using a user-supplied Fine-grained Personal Access Token. There is no dedicated authentication backend.

## Reporting a vulnerability

Please do not publish credentials, private data, or exploit details in public issues. Use GitHub's private vulnerability reporting for this repository when it is enabled:

https://github.com/thedeverfankhajo-bot/Golshiftehlabafi/security/advisories/new

If private reporting is unavailable, contact the repository owner privately through their GitHub profile before sharing technical details.

## Credential handling

Never commit a GitHub token, Cloudflare secret, private key, or other credential. If a token is exposed, revoke it immediately in GitHub; deleting it from the repository does not invalidate it.
