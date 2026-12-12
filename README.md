### Bloodtestnearme

App to manage blood tests, labs, and patient bookings

### Installation

You can install this app using the [bench](https://github.com/frappe/bench) CLI:

```bash
cd $PATH_TO_YOUR_BENCH
bench get-app $URL_OF_THIS_REPO --branch develop
bench install-app bloodtestnearme
```

### Frontend

The Vue 3 frontend built with Frappe UI is in `frontend/`.

```bash
cd apps/bloodtestnearme/frontend
yarn install
yarn dev
```

For production, build the frontend with `yarn build`. The build output is written to the app's `public/frontend/` directory.

Open the Vue dashboard inside Frappe Desk at `/app/bloodtest-dashboard`, or select **Vue Dashboard** from the **Triguna Dashboard** workspace. The old `/app/dashbord` route redirects to the Vue page. After adding or renaming the Desk page, reload its metadata with `bench --site <site> reload-doc bloodtestnearme page bloodtest-dashboard`, then rebuild Desk assets with `bench build --app bloodtestnearme`.

In development only, add `"ignore_csrf": 1` to the site's `site_config.json` if requests from the Vite dev server fail with CSRF errors. Do not enable this setting in production.

### Contributing

This app uses `pre-commit` for code formatting and linting. Please [install pre-commit](https://pre-commit.com/#installation) and enable it for this repository:

```bash
cd apps/bloodtestnearme
pre-commit install
```

Pre-commit is configured to use the following tools for checking and formatting your code:

- ruff
- eslint
- prettier
- pyupgrade

### CI

This app can use GitHub Actions for CI. The following workflows are configured:

- CI: Installs this app and runs unit tests on every push to `develop` branch.
- Linters: Runs [Frappe Semgrep Rules](https://github.com/frappe/semgrep-rules) and [pip-audit](https://pypi.org/project/pip-audit/) on every pull request.


### License

mit
