#!/usr/bin/env bash
set -euo pipefail

cd "./pipeline/"
./mvnw --batch-mode -s maven-settings.xml verify -P integration-test -DskipTests -Dbazel.build.dir=target/bazel-openapi
