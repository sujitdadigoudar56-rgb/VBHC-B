import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import type { DomainEvent } from '../../../shared/domain/domain-event';
import {
  SITE_CONTENT_EVENTS,
  type SiteContentChangedPayload,
} from '../../content/site-content/domain/events/site-content.events';
import {
  COMPANY_STAT_EVENTS,
  type CompanyStatChangedPayload,
} from '../../content/company-stats/domain/events/company-stat.events';
import {
  TEAM_MEMBER_EVENTS,
  type TeamMemberChangedPayload,
} from '../../content/team-members/domain/events/team-member.events';
import {
  TESTIMONIAL_EVENTS,
  type TestimonialChangedPayload,
} from '../../content/testimonials/domain/events/testimonial.events';
import {
  VIRTUAL_EXPERIENCE_EVENTS,
  type VirtualExperienceChangedPayload,
} from '../../experience/domain/events/virtual-experience.events';
import {
  LATEST_UPDATE_EVENTS,
  type LatestUpdatePublishedPayload,
} from '../../content/latest-updates/domain/events/latest-update.events';
import {
  PRESS_RELEASE_EVENTS,
  type PressReleasePublishedPayload,
} from '../../content/press-releases/domain/events/press-release.events';
import {
  INVESTOR_RELATIONS_EVENTS,
  type FinancialReportPublishedPayload,
  type ShareInfoUpdatedPayload,
} from '../../investor-relations/domain/events/investor-relations.events';
import {
  PROJECT_EVENTS,
  type ProjectEventPayload,
  type ProjectPropertyTypeLinkedPayload,
} from '../../project/domain/events/project.events';
import {
  SITE_REVALIDATOR,
  type ISiteRevalidator,
} from '../domain/site-revalidator.interface';

/**
 * Turns publish events into ISR revalidation calls, so an editor's publish is
 * reflected on the site immediately instead of whenever the page's revalidate
 * window happens to expire.
 *
 * A leaf consumer, exactly like NotificationListener: the publishing contexts
 * never call in here and never learn that a web tier exists. Re-delivering an
 * event only re-revalidates a page, so every handler is naturally idempotent
 * (Section 13).
 */
@Injectable()
export class SiteRevalidationListener {
  constructor(
    @Inject(SITE_REVALIDATOR) private readonly revalidator: ISiteRevalidator,
  ) {}

  @OnEvent(PROJECT_EVENTS.CREATED)
  @OnEvent(PROJECT_EVENTS.UPDATED)
  @OnEvent(PROJECT_EVENTS.PUBLISHED)
  handleProjectChanged(event: DomainEvent<ProjectEventPayload>): Promise<void> {
    // The slug also refreshes /projects/[slug]; the listing and sitemap go
    // stale on any project change, published or not.
    return this.revalidator.revalidate('Project', {
      slug: event.payload.slug,
      correlationId: event.correlationId,
    });
  }

  @OnEvent(PROJECT_EVENTS.PROPERTY_TYPE_LINKED)
  handlePropertyTypeLinked(
    event: DomainEvent<ProjectPropertyTypeLinkedPayload>,
  ): Promise<void> {
    // Drives the NRI enquiry form's property-type dropdown.
    return this.revalidator.revalidate('PropertyType', {
      correlationId: event.correlationId,
    });
  }

  @OnEvent(PRESS_RELEASE_EVENTS.PUBLISHED)
  handlePressReleasePublished(
    event: DomainEvent<PressReleasePublishedPayload>,
  ): Promise<void> {
    return this.revalidator.revalidate('PressRelease', {
      slug: event.payload.slug,
      correlationId: event.correlationId,
    });
  }

  @OnEvent(LATEST_UPDATE_EVENTS.PUBLISHED)
  handleLatestUpdatePublished(
    event: DomainEvent<LatestUpdatePublishedPayload>,
  ): Promise<void> {
    return this.revalidator.revalidate('LatestUpdate', {
      slug: event.payload.slug,
      correlationId: event.correlationId,
    });
  }

  @OnEvent(INVESTOR_RELATIONS_EVENTS.FINANCIAL_REPORT_PUBLISHED)
  handleFinancialReportPublished(
    event: DomainEvent<FinancialReportPublishedPayload>,
  ): Promise<void> {
    return this.revalidator.revalidate('FinancialReport', {
      correlationId: event.correlationId,
    });
  }

  @OnEvent(INVESTOR_RELATIONS_EVENTS.SHARE_INFO_UPDATED)
  handleShareInfoUpdated(
    event: DomainEvent<ShareInfoUpdatedPayload>,
  ): Promise<void> {
    return this.revalidator.revalidate('ShareInfo', {
      correlationId: event.correlationId,
    });
  }

  @OnEvent(SITE_CONTENT_EVENTS.CHANGED)
  handleSiteContentChanged(
    event: DomainEvent<SiteContentChangedPayload>,
  ): Promise<void> {
    // Section keys are namespaced by page, so the frontend can narrow the
    // revalidation to the one page that owns the section.
    return this.revalidator.revalidate('SiteContentBlock', {
      slug: event.payload.sectionKey,
      correlationId: event.correlationId,
    });
  }

  @OnEvent(COMPANY_STAT_EVENTS.CHANGED)
  handleCompanyStatChanged(
    event: DomainEvent<CompanyStatChangedPayload>,
  ): Promise<void> {
    return this.revalidator.revalidate('CompanyStat', {
      correlationId: event.correlationId,
    });
  }

  @OnEvent(TEAM_MEMBER_EVENTS.CHANGED)
  handleTeamMemberChanged(
    event: DomainEvent<TeamMemberChangedPayload>,
  ): Promise<void> {
    // Founders and leadership quotes feed /about-us; board members /investors.
    return this.revalidator.revalidate('TeamMember', {
      correlationId: event.correlationId,
    });
  }

  @OnEvent(TESTIMONIAL_EVENTS.CHANGED)
  handleTestimonialChanged(
    event: DomainEvent<TestimonialChangedPayload>,
  ): Promise<void> {
    return this.revalidator.revalidate('Testimonial', {
      correlationId: event.correlationId,
    });
  }

  @OnEvent(VIRTUAL_EXPERIENCE_EVENTS.CHANGED)
  handleVirtualExperienceChanged(
    event: DomainEvent<VirtualExperienceChangedPayload>,
  ): Promise<void> {
    return this.revalidator.revalidate('VirtualExperience', {
      correlationId: event.correlationId,
    });
  }
}
