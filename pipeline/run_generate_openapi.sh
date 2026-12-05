#!/usr/bin/env bash
set -euo pipefail

cd "./pipeline/"
./mvnw --batch-mode -s maven-settings.xml verify -P integration-test -DskipTests -Dbuild.dir=target/bazel-openapi
