module "website-static-cloudfront-s3" {
  source  = "nulllogic/website-static-cloudfront-s3/aws"
  version = "~> 1.1"

  zone_name = "slav.academy"

  sites = {
    # Keep the key "main": the module moves its 0.x resources here.
    main = {
      domain       = "slav.academy"
      www_redirect = true # www.slav.academy/* -> 301 -> slav.academy/*

      txt_records = [var.google_site_verification, var.google_site_verification_slav]

      s3 = {
        bucket = "slav.academy"
      }

      cloudfront = {
        price_class = "PriceClass_200"

        # Pages: 1 day at the edge, `make sync` invalidates /* after each deploy.
        default_cache_policy = "html"

        # Hashed Astro build files never change under the same name: 1 year.
        cache_rules = [
          { path_pattern = "/_astro/*", cache_policy = "astro-assets" },
        ]

        assets_cache = { path_patterns = [] } # replaced by cache_rules
      }

      headers = {
        content_security_policy = "frame-src youtube.com www.youtube.com www.youtube-nocookie.com; frame-ancestors 'none'; default-src 'none'; img-src * data:; font-src 'self'; script-src 'self' 'unsafe-inline' www.youtube.com www.youtube-nocookie.com; style-src 'self' 'unsafe-inline'; object-src 'none' ; manifest-src 'self'"
      }
    }

    # Shared CDN for static files: fonts, images, video and other large files.
    # Files are versioned (logo.3f2a.svg, /v2/...), so they are cached for a year.
    cdn = {
      domain = "cdn.slav.academy"

      s3 = {
        bucket = "cdn.slav.academy"
      }

      # Lets every hostname in `sites` load fonts/media cross-origin; new sites are added automatically.
      cors = {
        allow_module_sites = true
      }

      cloudfront = {
        price_class   = "PriceClass_200"
        index_rewrite = false # plain files, no /path -> /path/index.html

        cache = {
          min_ttl     = 0
          default_ttl = 31536000 # 1 year
          max_ttl     = 31536000
        }

        assets_cache = {
          path_patterns = [] # everything is long-lived already
        }

        custom_error_responses = [] # missing files: plain 403 instead of /404.html
      }

      headers = {
        # Locks down files opened directly (e.g. an SVG with scripts); doesn't affect embedding.
        content_security_policy = "default-src 'none'; img-src 'self' data:; media-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; sandbox"
        custom = {
          "Cross-Origin-Resource-Policy" = "cross-origin"
        }
      }
    }
  }

  providers = {
    aws.main         = aws.main
    aws.acm_provider = aws.acm_provider
  }

  tags = {
    Project     = "slav.academy"
    Environment = "dev"
    Terraform   = "true"
  }
}
