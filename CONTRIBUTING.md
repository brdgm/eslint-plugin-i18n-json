[Originally sourced from the 🏎 `downshift` contributing guide](https://github.com/downshift-js/downshift/edit/master/CONTRIBUTING.md)

# Contributing

Thanks for being willing to contribute!

**Working on your first Pull Request?** You can learn how from this _free_
series [How to Contribute to an Open Source Project on GitHub][egghead]

## Project setup

1.  Fork and clone the repo
2.  Create a branch for your PR

> Tip: Keep your `develop` branch pointing at this repository and make
> pull requests from branches on your fork. To do this, run:
>
> ```
> git remote add upstream https://github.com/brdgm/eslint-plugin-i18n-json.git
> git fetch upstream
> git branch --set-upstream-to=upstream/develop develop
> ```
>
> This will add the original repository as a "remote" called "upstream," Then
> fetch the git information from that remote, then set your local `develop`
> branch to use the upstream develop branch whenever you run `git pull`. Then you
> can make all of your pull request branches based on this `develop` branch.
> Whenever you want to update your version of `develop`, do a regular `git pull`.

## Committing and Pushing changes

Please make sure to run the tests (`npm run test`, including lint) before you commit
your changes. You can run `npm run jest -- -u` which will update any snapshots
that need updating. Make sure to include those changes (if they exist) in your
commit. Lint issues can be fixed automatically with `npm run lint:fix`.

The Jest tests require Node.js >= 24.9, because Jest supports loading ESM-only
dependencies only from this version on. `npm run test:smoke` verifies the plugin
on all supported Node.js versions.

## Help needed

Please feel free to create an issue to discuss.

Thanks!!! :smile:

---

## For Maintainers

### Making PR(s)

1. properly set your public git email locally for this repo: `git config user.email my-public-email@provider.com`

### Publishing A New Version

1. Merge changes into `develop`, which updates the release draft.
2. Ensure `package.json` and `package-lock.json` contain the intended release
   version. Run `npm run test` (including lint) before releasing.
3. In GitHub Actions, manually run **Release and Publish** on `develop`.
   The workflow validates the project, starts and finishes a git-flow release,
   pushes the `master`/`develop` merges and the version tag (without a `v`
   prefix), and publishes the package to the public npm registry with provenance.
4. The workflow increments the patch version on `develop`, pushes the
   next-version commit, and publishes the GitHub release through Release Drafter.
