.PHONY: cloud build clean sync prune watch html

CURRENT_DIR := $(PWD)
SCSSLEON_DIR := ~/Developer/my/scssleon
# Read only when a target needs it
CLOUDFRONT_ID = $(shell docker container run --rm -v ~/.aws:/root/.aws -v ${CURRENT_DIR}/cloud:/tf --workdir /tf hashicorp/terraform:latest output -raw cloudfront_id)
# 1 year
CACHE_CONTROL := 31536000

include .env

BUILD := npm i -f --no-audit --no-fund && npm run build

cloud:
	@echo "[Applying TerraForm]"
	docker container run -it --rm -v ~/.aws:/root/.aws -e TF_VAR_google_site_verification=$(TF_VAR_google_site_verification) -e TF_VAR_google_site_verification_slav=$(TF_VAR_google_site_verification_slav) -v ${CURRENT_DIR}/cloud:/tf --workdir /tf hashicorp/terraform:latest init
	docker container run -it --rm -v ~/.aws:/root/.aws -e TF_VAR_google_site_verification=$(TF_VAR_google_site_verification) -e TF_VAR_google_site_verification_slav=$(TF_VAR_google_site_verification_slav) -v ${CURRENT_DIR}/cloud:/tf --workdir /tf hashicorp/terraform:latest plan
	docker container run -it --rm -v ~/.aws:/root/.aws \
			-e TF_VAR_google_site_verification=$(TF_VAR_google_site_verification) \
			-e TF_VAR_google_site_verification_slav=$(TF_VAR_google_site_verification_slav) \
			-v ${CURRENT_DIR}/cloud:/tf \
			--workdir /tf hashicorp/terraform:latest apply

build:
	@echo "[Building Docker image]"
	docker build -t slav . -f ${CURRENT_DIR}/.config/docker/watch.Dockerfile

watch:
	@echo "✨👉 \033[0;32mRunning\033[0m Docker 🐳 slav.academy (Astro)"
	docker compose up --remove-orphans

html :
	docker compose run --rm -e INDEXNOW_KEY="--blank--" astro sh -c "$(BUILD)"

AWS := docker run --rm -v ~/.aws:/root/.aws -v ${CURRENT_DIR}/frontend:/dist:ro public.ecr.aws/aws-cli/aws-cli:latest

# Order matters: assets first, then the pages that use them, so the live site never links
# to a missing file. Every step stops the publish if it fails.
# Nothing is deleted: `make prune` removes files the current build no longer has.
sync :
	docker compose run --rm astro sh -c "$(BUILD)"
	@echo "[1/2 Uploading website to slav.academy]"
	$(AWS) s3 sync /dist/_astro s3://slav.academy/_astro --size-only --no-progress --exclude "*.DS_Store" --cache-control "max-age=${CACHE_CONTROL}"
	$(AWS) s3 sync /dist s3://slav.academy --no-progress --exclude "_astro/*" --exclude "*.DS_Store"
	@echo "[2/2 Refreshing the CloudFront cache]"
	@dist=${CLOUDFRONT_ID}; \
		id=$$($(AWS) cloudfront create-invalidation --distribution-id $$dist --paths '/*' --query Invalidation.Id --output text) && \
		$(AWS) cloudfront wait invalidation-completed --distribution-id $$dist --id $$id

# Run after `make sync`: deletes files from slav.academy that are not in frontend/
prune :
	$(AWS) s3 sync /dist s3://slav.academy --size-only --delete --no-progress --exclude "*.DS_Store"

clean :
	docker compose down --rmi all -v --remove-orphans