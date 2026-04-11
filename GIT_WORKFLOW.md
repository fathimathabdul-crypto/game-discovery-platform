# Git Workflow
# Overview
The recommendation system was built in its own feature branch so that the main branch stayed clean and stable throughout development. All changes were isolated to the feature branch and only introduced to main throug a pull request.

# Steps followed

1. Created the feature branch

Before writing any code, a new branch was created from main:
```bash
git checkout -b feature/game-recommendation-system
```

2. Committed regularly during development

During development, commits were made as each piece of functionality was completed and the backend actions, the controller, the routes, the mailable, the scheduler, and the frontend component. This made it easy to track progress and revert individual changes if needed.

3. Squashed commits before pushing

Once everything was working, all the development commits were squashed into a single clean commit using interactive rebase:
```bash
git rebase -i HEAD~<number-of-commits>
```

In the editor that opened, every line except the first was changed from `pick` to `squash`. Git then opened a second editor to write the final combined commit message:
```
feat: game recommendation system
```

4. Force pushed the squashed commit

Because squashing rewrites history a regular push would be rejected so thhe following command was used to push safely:
```bash
git push --force-with-lease origin feature/game-recommendation-system
```

5. Opened a pull request

A PR was opened on GitHub targeting `main` with a description of the feature. Reviews were requested from `Ali-Mujuthaba` and `Abdulla-Fareez`. The branch was not merged.

# Screenshots

# Feature branch before squashing 
![Before squashing](./before-squash.png)

# Feature branch after squashing 
![After squashing](./after-squash.png)