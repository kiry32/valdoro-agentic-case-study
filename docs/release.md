# Build and release

```mermaid
flowchart TD
  A[Tests and web build] --> B[Android package<br/>built and signed on my PC]
  A --> C[Private GitHub repository]
  C --> D[iPhone package<br/>built and signed on a cloud Mac]
  B --> E{My approval}
  D --> E
  E --> F[Google Play review]
  E --> G[App Store review]
```

## Android

```sh
npm test
npm run build            # type check and web bundle
npx cap sync android     # copies the bundle into the Android project
cd android && ./gradlew bundleRelease
```

The result is a signed package ready for Google Play. Keys and their passwords stay on my PC and have never entered git.

## iPhone, without owning a Mac

Building for iPhone requires macOS, so the build runs on [Codemagic](https://codemagic.io). Shortened from the real configuration:

```yaml
ios-release:
  instance_type: mac_mini_m2
  integrations:
    app_store_connect: CodeMagic      # the key is stored there, not in the repository
  scripts:
    - npm ci && npm run build && npx cap sync ios
    - xcode-project use-profiles      # signing
    - agvtool new-version -all "$N"   # N = highest build already uploaded + 1
    - xcode-project build-ipa --project "ios/App/App.xcodeproj" --scheme "App"
  publishing:
    app_store_connect:
      submit_to_testflight: true
```

The build number is computed because of an actual mistake: a build was started with the wrong number and had to be run again.

## How the agent submits a version

Codemagic delivers the iPhone build to App Store Connect. For everything else the agent works in my Chrome browser, where I am already signed in, much as a person would:

1. starts the cloud build and waits for the result;
2. opens Google Play Console, uploads the package and writes the release notes;
3. opens App Store Connect, selects the build and fills in what is new;
4. submits for review, **only after my explicit yes**;
5. later, checks the public store pages to confirm that the version is really there.

What stays with me: signing in, passwords, verification codes, and decisions about legal declarations.

So "the agent publishes by itself" is only half true. It carries out every step, but it does not decide to publish.
