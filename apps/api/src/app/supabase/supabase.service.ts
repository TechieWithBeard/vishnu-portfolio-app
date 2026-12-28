import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  ProfileData,
  ExperienceItem,
  ProjectItem,
  WritingItem,
  DemoItem,
  SkillCategoryItem,
  AgentQueryLog,
  SiteVisitEntry,
  SiteVisitSummary,
} from '../types/portfolio.types';
import {
  initialProfile,
  initialExperience,
  initialProjects,
  initialWriting,
  initialDemos,
  initialSkills,
} from '../data/initial-data';

@Injectable()
export class SupabaseService implements OnModuleInit {
  private readonly logger = new Logger(SupabaseService.name);
  private client: SupabaseClient | null = null;
  private isSupabaseConnected = false;

  // Local In-Memory Fallback & Sync Cache
  private profileStore: ProfileData = { ...initialProfile };
  private experienceStore: ExperienceItem[] = [...initialExperience];
  private projectsStore: ProjectItem[] = [...initialProjects];
  private writingStore: WritingItem[] = [...initialWriting];
  private demosStore: DemoItem[] = [...initialDemos];
  private skillsStore: SkillCategoryItem[] = [...initialSkills];
  private arcadeHighScoreStore = 240;
  private queryLogsStore: AgentQueryLog[] = [];
  private siteVisitsStore: SiteVisitEntry[] = [];

  onModuleInit() {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey && !supabaseUrl.includes('YOUR_') && !supabaseUrl.includes('your-project-id')) {
      try {
        this.client = createClient(supabaseUrl, supabaseKey, {
          auth: { persistSession: false },
        });
        this.isSupabaseConnected = true;
        this.logger.log(`✅ Supabase client initialized with URL: ${supabaseUrl}`);
        this.syncFromSupabase();
      } catch (err: any) {
        this.logger.warn(`⚠️ Failed to initialize Supabase client: ${err.message}. Using Local Store.`);
      }
    } else {
      this.logger.log('ℹ️ No valid Supabase credentials configured. Running in Local Store mode.');
    }
  }

  private sanitizeAvailability(av: any) {
    if (!av) return initialProfile.availability;
    return {
      status: /open|seeking|opportunit/i.test(av.status || '')
        ? initialProfile.availability.status
        : (av.status || initialProfile.availability.status),
      target: av.target || initialProfile.availability.target,
      note: /opportunit|avail/i.test(av.note || '')
        ? initialProfile.availability.note
        : (av.note || initialProfile.availability.note),
    };
  }

  public async syncFromSupabase(): Promise<void> {
    if (!this.client) return;
    try {
      // Profile
      const { data: pData, error: pErr } = await this.client.from('profile').select('*').limit(1).single();
      if (pData && !pErr) {
        this.profileStore = {
          id: pData.id,
          name: pData.name,
          alias: pData.alias || initialProfile.alias,
          title: pData.title,
          tagline: pData.tagline,
          location: pData.location,
          email: pData.email,
          phone: pData.phone,
          linkedin: pData.linkedin,
          github: pData.github,
          summary: pData.summary,
          availability: this.sanitizeAvailability(pData.availability),
          skills: pData.skills || initialProfile.skills,
          updatedAt: pData.updated_at,
        };
      }

      // Experience
      const { data: eData, error: eErr } = await this.client
        .from('experience')
        .select('*')
        .order('order_index', { ascending: true });
      if (eData && !eErr && eData.length > 0) {
        this.experienceStore = eData.map((item: any) => ({
          id: item.id,
          role: item.role,
          company: item.company,
          period: item.period,
          location: item.location,
          highlights: item.highlights || [],
          tech: item.tech || [],
          orderIndex: item.order_index ?? 0,
        }));
      }

      // Projects
      const { data: prData, error: prErr } = await this.client
        .from('projects')
        .select('*')
        .order('order_index', { ascending: true });
      if (prData && !prErr && prData.length > 0) {
        this.projectsStore = prData.map((item: any) => ({
          id: item.id,
          title: item.title,
          description: item.description,
          role: item.role,
          tech: item.tech || [],
          highlights: item.highlights || [],
          github: item.github,
          liveDemo: item.live_demo,
          demoType: item.demo_type,
          featured: item.featured ?? false,
          category: item.category || 'Architecture',
          orderIndex: item.order_index ?? 0,
        }));
      }

      // Writing
      const { data: wData, error: wErr } = await this.client
        .from('writing')
        .select('*')
        .order('order_index', { ascending: true });
      if (!wErr && Array.isArray(wData)) {
        this.writingStore = wData.map((item: any) => ({
          id: item.id,
          title: item.title,
          platform: item.platform,
          url: item.url,
          publishedAt: item.published_at,
          summary: item.summary,
          tags: item.tags || [],
          thumbnail: item.thumbnail,
          readTime: item.read_time,
          featured: item.featured ?? false,
          orderIndex: item.order_index ?? 0,
        }));
      }

      // Demos
      const { data: dData, error: dErr } = await this.client
        .from('demos')
        .select('*')
        .order('order_index', { ascending: true });
      if (dData && !dErr && dData.length > 0) {
        this.demosStore = dData.map((item: any) => ({
          id: item.id,
          title: item.title,
          description: item.description,
          type: item.type,
          remoteName: item.remote_name,
          exposedModule: item.exposed_module,
          url: item.url,
          documentation: item.documentation,
          video: item.video,
          status: item.status,
          tech: item.tech || [],
          tags: item.tags || [],
          sandbox: item.sandbox,
          orderIndex: item.order_index ?? 0,
        }));
      }

      // Skills
      const { data: sData, error: sErr } = await this.client
        .from('skills')
        .select('*')
        .order('order_index', { ascending: true });
      if (sData && !sErr && sData.length > 0) {
        this.skillsStore = sData.map((item: any) => ({
          id: item.id,
          category: item.category,
          categoryLabel: item.category_label,
          items: item.items || [],
          orderIndex: item.order_index ?? 0,
        }));
      }

      this.logger.log('✨ Data successfully synced from Supabase Cloud');
    } catch (error: any) {
      this.logger.warn(`Failed to sync from Supabase: ${error.message}. Retaining local store.`);
    }
  }

  // --- HEALTH & STATUS ---
  getHealthStatus() {
    return {
      status: 'ok',
      storageMode: this.isSupabaseConnected ? 'supabase' : 'local-store',
      supabaseConfigured: this.isSupabaseConnected,
      counts: {
        experience: this.experienceStore.length,
        projects: this.projectsStore.length,
        writing: this.writingStore.length,
        demos: this.demosStore.length,
        skillCategories: this.skillsStore.length,
      },
      timestamp: new Date().toISOString(),
    };
  }

  // --- PROFILE ---
  async getProfile(): Promise<ProfileData> {
    if (this.client) {
      try {
        const { data, error } = await this.client.from('profile').select('*').limit(1).single();
        if (data && !error) {
          this.profileStore = {
            id: data.id,
            name: data.name,
            alias: data.alias || initialProfile.alias,
            title: data.title,
            tagline: data.tagline,
            location: data.location,
            email: data.email,
            phone: data.phone,
            linkedin: data.linkedin,
            github: data.github,
            summary: data.summary,
            availability: this.sanitizeAvailability(data.availability),
            skills: data.skills || initialProfile.skills,
            updatedAt: data.updated_at,
          };
        }
      } catch (err: any) {
        this.logger.warn(`Supabase getProfile error: ${err.message}. Serving local cache.`);
      }
    }
    return this.profileStore;
  }

  async updateProfile(profile: Partial<ProfileData>): Promise<ProfileData> {
    this.profileStore = {
      ...this.profileStore,
      ...profile,
      updatedAt: new Date().toISOString(),
    };

    if (this.client) {
      try {
        await this.client.from('profile').upsert({
          id: this.profileStore.id || 'default',
          name: this.profileStore.name,
          alias: this.profileStore.alias,
          title: this.profileStore.title,
          tagline: this.profileStore.tagline,
          location: this.profileStore.location,
          email: this.profileStore.email,
          phone: this.profileStore.phone,
          linkedin: this.profileStore.linkedin,
          github: this.profileStore.github,
          summary: this.profileStore.summary,
          availability: this.profileStore.availability,
          skills: this.profileStore.skills,
          updated_at: new Date().toISOString(),
        });
      } catch (err: any) {
        this.logger.warn(`Supabase updateProfile error: ${err.message}`);
      }
    }

    return this.profileStore;
  }

  // --- EXPERIENCE ---
  async getExperience(): Promise<ExperienceItem[]> {
    if (this.client) {
      try {
        const { data, error } = await this.client
          .from('experience')
          .select('*')
          .order('order_index', { ascending: true });
        if (data && !error && data.length > 0) {
          this.experienceStore = data.map((item: any) => ({
            id: item.id,
            role: item.role,
            company: item.company,
            period: item.period,
            location: item.location,
            highlights: item.highlights || [],
            tech: item.tech || [],
            orderIndex: item.order_index ?? 0,
          }));
        }
      } catch (err: any) {
        this.logger.warn(`Supabase getExperience error: ${err.message}. Serving local cache.`);
      }
    }
    return [...this.experienceStore].sort((a, b) => a.orderIndex - b.orderIndex);
  }

  async createExperience(item: Omit<ExperienceItem, 'id'> & { id?: string }): Promise<ExperienceItem> {
    const newItem: ExperienceItem = {
      id: item.id || `exp-${Date.now()}`,
      role: item.role,
      company: item.company,
      period: item.period,
      location: item.location,
      highlights: item.highlights || [],
      tech: item.tech || [],
      orderIndex: item.orderIndex ?? this.experienceStore.length + 1,
    };

    this.experienceStore.push(newItem);

    if (this.client) {
      try {
        await this.client.from('experience').insert({
          id: newItem.id,
          role: newItem.role,
          company: newItem.company,
          period: newItem.period,
          location: newItem.location,
          highlights: newItem.highlights,
          tech: newItem.tech,
          order_index: newItem.orderIndex,
        });
      } catch (err: any) {
        this.logger.warn(`Supabase createExperience error: ${err.message}`);
      }
    }

    return newItem;
  }

  async updateExperience(id: string, updates: Partial<ExperienceItem>): Promise<ExperienceItem> {
    const index = this.experienceStore.findIndex((e) => e.id === id);
    if (index === -1) {
      throw new Error(`Experience with id '${id}' not found`);
    }

    this.experienceStore[index] = {
      ...this.experienceStore[index],
      ...updates,
    };

    const updated = this.experienceStore[index];

    if (this.client) {
      try {
        await this.client
          .from('experience')
          .update({
            role: updated.role,
            company: updated.company,
            period: updated.period,
            location: updated.location,
            highlights: updated.highlights,
            tech: updated.tech,
            order_index: updated.orderIndex,
          })
          .eq('id', id);
      } catch (err: any) {
        this.logger.warn(`Supabase updateExperience error: ${err.message}`);
      }
    }

    return updated;
  }

  async deleteExperience(id: string): Promise<boolean> {
    const index = this.experienceStore.findIndex((e) => e.id === id);
    if (index === -1) return false;

    this.experienceStore.splice(index, 1);

    if (this.client) {
      try {
        await this.client.from('experience').delete().eq('id', id);
      } catch (err: any) {
        this.logger.warn(`Supabase deleteExperience error: ${err.message}`);
      }
    }

    return true;
  }

  // --- PROJECTS ---
  async getProjects(featuredOnly = false, category?: string): Promise<ProjectItem[]> {
    if (this.client) {
      try {
        let query = this.client.from('projects').select('*').order('order_index', { ascending: true });
        if (featuredOnly) {
          query = query.eq('featured', true);
        }
        if (category) {
          query = query.ilike('category', category);
        }
        const { data, error } = await query;
        if (data && !error && data.length > 0) {
          this.projectsStore = data.map((item: any) => ({
            id: item.id,
            title: item.title,
            description: item.description,
            role: item.role,
            tech: item.tech || [],
            highlights: item.highlights || [],
            github: item.github,
            liveDemo: item.live_demo,
            demoType: item.demo_type,
            featured: item.featured ?? false,
            category: item.category || 'Architecture',
            orderIndex: item.order_index ?? 0,
          }));
        }
      } catch (err: any) {
        this.logger.warn(`Supabase getProjects error: ${err.message}. Serving local cache.`);
      }
    }

    let result = [...this.projectsStore].sort((a, b) => a.orderIndex - b.orderIndex);
    if (featuredOnly) {
      result = result.filter((p) => p.featured);
    }
    if (category) {
      result = result.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }
    return result;
  }

  async createProject(item: Omit<ProjectItem, 'id'> & { id?: string }): Promise<ProjectItem> {
    const newItem: ProjectItem = {
      id: item.id || `proj-${Date.now()}`,
      title: item.title,
      description: item.description,
      role: item.role || 'Senior Frontend Engineer',
      tech: item.tech || [],
      highlights: item.highlights || [],
      github: item.github ?? null,
      liveDemo: item.liveDemo ?? null,
      demoType: item.demoType || 'native-federation',
      featured: item.featured ?? false,
      category: item.category || 'Architecture',
      orderIndex: item.orderIndex ?? this.projectsStore.length + 1,
    };

    this.projectsStore.push(newItem);

    if (this.client) {
      try {
        await this.client.from('projects').insert({
          id: newItem.id,
          title: newItem.title,
          description: newItem.description,
          role: newItem.role,
          tech: newItem.tech,
          highlights: newItem.highlights,
          github: newItem.github,
          live_demo: newItem.liveDemo,
          demo_type: newItem.demoType,
          featured: newItem.featured,
          category: newItem.category,
          order_index: newItem.orderIndex,
        });
      } catch (err: any) {
        this.logger.warn(`Supabase createProject error: ${err.message}`);
      }
    }

    return newItem;
  }

  async updateProject(id: string, updates: Partial<ProjectItem>): Promise<ProjectItem> {
    const index = this.projectsStore.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new Error(`Project with id '${id}' not found`);
    }

    this.projectsStore[index] = {
      ...this.projectsStore[index],
      ...updates,
    };

    const updated = this.projectsStore[index];

    if (this.client) {
      try {
        await this.client
          .from('projects')
          .update({
            title: updated.title,
            description: updated.description,
            role: updated.role,
            tech: updated.tech,
            highlights: updated.highlights,
            github: updated.github,
            live_demo: updated.liveDemo,
            demo_type: updated.demoType,
            featured: updated.featured,
            category: updated.category,
            order_index: updated.orderIndex,
          })
          .eq('id', id);
      } catch (err: any) {
        this.logger.warn(`Supabase updateProject error: ${err.message}`);
      }
    }

    return updated;
  }

  async deleteProject(id: string): Promise<boolean> {
    const index = this.projectsStore.findIndex((p) => p.id === id);
    if (index === -1) return false;

    this.projectsStore.splice(index, 1);

    if (this.client) {
      try {
        await this.client.from('projects').delete().eq('id', id);
      } catch (err: any) {
        this.logger.warn(`Supabase deleteProject error: ${err.message}`);
      }
    }

    return true;
  }

  // --- WRITING / ARTICLES ---
  async getWriting(platform?: string): Promise<WritingItem[]> {
    if (this.client) {
      try {
        let query = this.client.from('writing').select('*').order('order_index', { ascending: true });
        if (platform) {
          query = query.ilike('platform', platform);
        }
        const { data, error } = await query;
        if (!error && Array.isArray(data)) {
          this.writingStore = data.map((item: any) => ({
            id: item.id,
            title: item.title,
            platform: item.platform,
            url: item.url,
            publishedAt: item.published_at,
            summary: item.summary,
            tags: item.tags || [],
            thumbnail: item.thumbnail,
            readTime: item.read_time,
            featured: item.featured ?? false,
            orderIndex: item.order_index ?? 0,
          }));
        }
      } catch (err: any) {
        this.logger.warn(`Supabase getWriting error: ${err.message}. Serving local cache.`);
      }
    }

    let result = [...this.writingStore].sort((a, b) => a.orderIndex - b.orderIndex);
    if (platform) {
      result = result.filter((w) => w.platform.toLowerCase() === platform.toLowerCase());
    }
    return result;
  }

  async createWriting(item: Omit<WritingItem, 'id'> & { id?: string }): Promise<WritingItem> {
    const newItem: WritingItem = {
      id: item.id || `art-${Date.now()}`,
      title: item.title,
      platform: item.platform || 'medium',
      url: item.url,
      publishedAt: item.publishedAt || new Date().toISOString().split('T')[0],
      summary: item.summary,
      tags: item.tags || [],
      thumbnail: item.thumbnail,
      readTime: item.readTime || '5 min read',
      featured: item.featured ?? true,
      orderIndex: item.orderIndex ?? this.writingStore.length + 1,
    };

    this.writingStore.push(newItem);

    if (this.client) {
      try {
        await this.client.from('writing').insert({
          id: newItem.id,
          title: newItem.title,
          platform: newItem.platform,
          url: newItem.url,
          published_at: newItem.publishedAt,
          summary: newItem.summary,
          tags: newItem.tags,
          thumbnail: newItem.thumbnail,
          read_time: newItem.readTime,
          featured: newItem.featured,
          order_index: newItem.orderIndex,
        });
      } catch (err: any) {
        this.logger.warn(`Supabase createWriting error: ${err.message}`);
      }
    }

    return newItem;
  }

  async updateWriting(id: string, updates: Partial<WritingItem>): Promise<WritingItem> {
    const index = this.writingStore.findIndex((w) => w.id === id);
    if (index === -1) {
      throw new Error(`Writing article with id '${id}' not found`);
    }

    this.writingStore[index] = {
      ...this.writingStore[index],
      ...updates,
    };

    const updated = this.writingStore[index];

    if (this.client) {
      try {
        await this.client
          .from('writing')
          .update({
            title: updated.title,
            platform: updated.platform,
            url: updated.url,
            published_at: updated.publishedAt,
            summary: updated.summary,
            tags: updated.tags,
            thumbnail: updated.thumbnail,
            read_time: updated.readTime,
            featured: updated.featured,
            order_index: updated.orderIndex,
          })
          .eq('id', id);
      } catch (err: any) {
        this.logger.warn(`Supabase updateWriting error: ${err.message}`);
      }
    }

    return updated;
  }

  async deleteWriting(id: string): Promise<boolean> {
    const index = this.writingStore.findIndex((w) => w.id === id);
    if (index === -1) return false;

    this.writingStore.splice(index, 1);

    if (this.client) {
      try {
        await this.client.from('writing').delete().eq('id', id);
      } catch (err: any) {
        this.logger.warn(`Supabase deleteWriting error: ${err.message}`);
      }
    }

    return true;
  }

  // --- DEMOS ---
  async getDemos(): Promise<DemoItem[]> {
    if (this.client) {
      try {
        const { data, error } = await this.client
          .from('demos')
          .select('*')
          .order('order_index', { ascending: true });
        if (data && !error && data.length > 0) {
          this.demosStore = data.map((item: any) => ({
            id: item.id,
            title: item.title,
            description: item.description,
            type: item.type,
            remoteName: item.remote_name,
            exposedModule: item.exposed_module,
            url: item.url,
            documentation: item.documentation,
            video: item.video,
            status: item.status,
            tech: item.tech || [],
            tags: item.tags || [],
            sandbox: item.sandbox,
            orderIndex: item.order_index ?? 0,
          }));
        }
      } catch (err: any) {
        this.logger.warn(`Supabase getDemos error: ${err.message}. Serving local cache.`);
      }
    }
    return [...this.demosStore].sort((a, b) => a.orderIndex - b.orderIndex);
  }

  async createDemo(item: Omit<DemoItem, 'id'> & { id?: string }): Promise<DemoItem> {
    const newItem: DemoItem = {
      id: item.id || `demo-${Date.now()}`,
      title: item.title,
      description: item.description,
      type: item.type || 'native-federation',
      remoteName: item.remoteName,
      exposedModule: item.exposedModule,
      url: item.url,
      documentation: item.documentation,
      video: item.video,
      status: item.status || 'live',
      tech: item.tech || [],
      tags: item.tags || [],
      sandbox: item.sandbox,
      orderIndex: item.orderIndex ?? this.demosStore.length + 1,
    };

    this.demosStore.push(newItem);

    if (this.client) {
      try {
        await this.client.from('demos').insert({
          id: newItem.id,
          title: newItem.title,
          description: newItem.description,
          type: newItem.type,
          remote_name: newItem.remoteName,
          exposed_module: newItem.exposedModule,
          url: newItem.url,
          documentation: newItem.documentation,
          video: newItem.video,
          status: newItem.status,
          tech: newItem.tech,
          tags: newItem.tags,
          sandbox: newItem.sandbox,
          order_index: newItem.orderIndex,
        });
      } catch (err: any) {
        this.logger.warn(`Supabase createDemo error: ${err.message}`);
      }
    }

    return newItem;
  }

  async updateDemo(id: string, updates: Partial<DemoItem>): Promise<DemoItem> {
    const index = this.demosStore.findIndex((d) => d.id === id);
    if (index === -1) {
      throw new Error(`Demo with id '${id}' not found`);
    }

    this.demosStore[index] = {
      ...this.demosStore[index],
      ...updates,
    };

    const updated = this.demosStore[index];

    if (this.client) {
      try {
        await this.client
          .from('demos')
          .update({
            title: updated.title,
            description: updated.description,
            type: updated.type,
            remote_name: updated.remoteName,
            exposed_module: updated.exposedModule,
            url: updated.url,
            documentation: updated.documentation,
            video: updated.video,
            status: updated.status,
            tech: updated.tech,
            tags: updated.tags,
            sandbox: updated.sandbox,
            order_index: updated.orderIndex,
          })
          .eq('id', id);
      } catch (err: any) {
        this.logger.warn(`Supabase updateDemo error: ${err.message}`);
      }
    }

    return updated;
  }

  async deleteDemo(id: string): Promise<boolean> {
    const index = this.demosStore.findIndex((d) => d.id === id);
    if (index === -1) return false;

    this.demosStore.splice(index, 1);

    if (this.client) {
      try {
        await this.client.from('demos').delete().eq('id', id);
      } catch (err: any) {
        this.logger.warn(`Supabase deleteDemo error: ${err.message}`);
      }
    }

    return true;
  }

  // --- SKILLS ---
  async getSkills(): Promise<SkillCategoryItem[]> {
    if (this.client) {
      try {
        const { data, error } = await this.client
          .from('skills')
          .select('*')
          .order('order_index', { ascending: true });
        if (data && !error && data.length > 0) {
          this.skillsStore = data.map((item: any) => ({
            id: item.id,
            category: item.category,
            categoryLabel: item.category_label,
            items: item.items || [],
            orderIndex: item.order_index ?? 0,
          }));
        }
      } catch (err: any) {
        this.logger.warn(`Supabase getSkills error: ${err.message}. Serving local cache.`);
      }
    }
    return [...this.skillsStore].sort((a, b) => a.orderIndex - b.orderIndex);
  }

  async updateSkills(categories: SkillCategoryItem[]): Promise<SkillCategoryItem[]> {
    this.skillsStore = [...categories];

    if (this.client) {
      try {
        for (const cat of categories) {
          await this.client.from('skills').upsert({
            id: cat.id,
            category: cat.category,
            category_label: cat.categoryLabel,
            items: cat.items,
            order_index: cat.orderIndex,
          });
        }
      } catch (err: any) {
        this.logger.warn(`Supabase updateSkills error: ${err.message}`);
      }
    }

    return this.skillsStore;
  }

  // --- SEED DATABASE ---
  async seedAll(): Promise<{ success: boolean; message: string }> {
    this.profileStore = { ...initialProfile };
    this.experienceStore = [...initialExperience];
    this.projectsStore = [...initialProjects];
    this.writingStore = [...initialWriting];
    this.demosStore = [...initialDemos];
    this.skillsStore = [...initialSkills];

    if (this.client) {
      try {
        // Upsert profile
        await this.client.from('profile').upsert({
          id: initialProfile.id,
          name: initialProfile.name,
          alias: initialProfile.alias,
          title: initialProfile.title,
          tagline: initialProfile.tagline,
          location: initialProfile.location,
          email: initialProfile.email,
          phone: initialProfile.phone,
          linkedin: initialProfile.linkedin,
          github: initialProfile.github,
          summary: initialProfile.summary,
          availability: initialProfile.availability,
          skills: initialProfile.skills,
        });

        // Insert experience
        for (const item of initialExperience) {
          await this.client.from('experience').upsert({
            id: item.id,
            role: item.role,
            company: item.company,
            period: item.period,
            location: item.location,
            highlights: item.highlights,
            tech: item.tech,
            order_index: item.orderIndex,
          });
        }

        // Insert projects
        for (const item of initialProjects) {
          await this.client.from('projects').upsert({
            id: item.id,
            title: item.title,
            description: item.description,
            role: item.role,
            tech: item.tech,
            highlights: item.highlights,
            github: item.github,
            live_demo: item.liveDemo,
            demo_type: item.demoType,
            featured: item.featured,
            category: item.category,
            order_index: item.orderIndex,
          });
        }

        // Insert writing
        for (const item of initialWriting) {
          await this.client.from('writing').upsert({
            id: item.id,
            title: item.title,
            platform: item.platform,
            url: item.url,
            published_at: item.publishedAt,
            summary: item.summary,
            tags: item.tags,
            thumbnail: item.thumbnail,
            read_time: item.readTime,
            featured: item.featured,
            order_index: item.orderIndex,
          });
        }

        // Insert demos
        for (const item of initialDemos) {
          await this.client.from('demos').upsert({
            id: item.id,
            title: item.title,
            description: item.description,
            type: item.type,
            remote_name: item.remoteName,
            exposed_module: item.exposedModule,
            url: item.url,
            documentation: item.documentation,
            video: item.video,
            status: item.status,
            tech: item.tech,
            tags: item.tags,
            sandbox: item.sandbox,
            order_index: item.orderIndex,
          });
        }

        // Insert skills
        for (const item of initialSkills) {
          await this.client.from('skills').upsert({
            id: item.id,
            category: item.category,
            category_label: item.categoryLabel,
            items: item.items,
            order_index: item.orderIndex,
          });
        }

        return { success: true, message: 'Seeded Supabase database and local store successfully' };
      } catch (err: any) {
        return {
          success: true,
          message: `Local store seeded. Supabase sync warning: ${err.message}`,
        };
      }
    }

    return { success: true, message: 'Local store seeded successfully' };
  }

  // ============================================================================
  // Persistent Visitor Quota / Rate Limiting
  // ============================================================================
  private visitorQuotaStore: Map<string, { promptsUsed: number; lastPromptAt: string; ipHash?: string }> = new Map();

  public async getVisitorQuota(
    visitorId: string,
    ipHash?: string
  ): Promise<{ promptsUsed: number; lastPromptAt?: string }> {
    if (!visitorId || visitorId === 'anonymous') {
      visitorId = ipHash ? `anon_${ipHash}` : 'anonymous';
    }

    if (this.client) {
      try {
        // Query by visitor_id
        const { data, error } = await this.client
          .from('agent_rate_limits')
          .select('prompts_used, last_prompt_at')
          .eq('id', visitorId)
          .maybeSingle();

        if (data && !error) {
          return {
            promptsUsed: data.prompts_used ?? 0,
            lastPromptAt: data.last_prompt_at,
          };
        }

        // Secondary anti-tamper check by IP hash if visitor ID was newly generated (e.g. Incognito)
        if (ipHash && ipHash !== 'anon') {
          const { data: ipData, error: ipError } = await this.client
            .from('agent_rate_limits')
            .select('prompts_used, last_prompt_at')
            .eq('ip_hash', ipHash)
            .order('prompts_used', { ascending: false })
            .limit(1)
            .maybeSingle();

          if (ipData && !ipError && (ipData.prompts_used || 0) >= 3) {
            return {
              promptsUsed: ipData.prompts_used ?? 0,
              lastPromptAt: ipData.last_prompt_at,
            };
          }
        }
      } catch (err: any) {
        this.logger.warn(`Supabase getVisitorQuota notice: ${err.message}. Using local store.`);
      }
    }

    // In-memory fallback
    const local = this.visitorQuotaStore.get(visitorId);
    if (local) {
      return { promptsUsed: local.promptsUsed, lastPromptAt: local.lastPromptAt };
    }

    if (ipHash && ipHash !== 'anon') {
      for (const entry of this.visitorQuotaStore.values()) {
        if (entry.ipHash === ipHash && entry.promptsUsed >= 3) {
          return { promptsUsed: entry.promptsUsed, lastPromptAt: entry.lastPromptAt };
        }
      }
    }

    return { promptsUsed: 0 };
  }

  public async incrementVisitorQuota(visitorId: string, ipHash?: string): Promise<number> {
    if (!visitorId || visitorId === 'anonymous') {
      visitorId = ipHash ? `anon_${ipHash}` : 'anonymous';
    }

    const now = new Date().toISOString();
    const existing = await this.getVisitorQuota(visitorId, ipHash);
    const updatedCount = (existing.promptsUsed || 0) + 1;

    if (this.client) {
      try {
        await this.client.from('agent_rate_limits').upsert({
          id: visitorId,
          ip_hash: ipHash || 'anon',
          prompts_used: updatedCount,
          last_prompt_at: now,
        });
      } catch (err: any) {
        this.logger.warn(`Supabase incrementVisitorQuota notice: ${err.message}. Updated local store.`);
      }
    }

    this.visitorQuotaStore.set(visitorId, {
      promptsUsed: updatedCount,
      lastPromptAt: now,
      ipHash,
    });

    return updatedCount;
  }

  // ============================================================================
  // Dynamic UI Budget (Separate quota prefix so chat quota stays independent)
  // ============================================================================
  public async getComposeAiQuota(
    visitorId: string,
    ipHash?: string,
  ): Promise<{ promptsUsed: number; lastPromptAt?: string }> {
    const cleanVid = visitorId && visitorId !== 'anonymous' ? `compose_${visitorId}` : '';
    const cleanIp = ipHash && ipHash !== 'anon' ? `compose_${ipHash}` : '';
    const lookupId = cleanVid || (cleanIp ? `compose_anon_${cleanIp}` : 'compose_anonymous');

    const vidQuota = await this.getVisitorQuota(lookupId, cleanIp || undefined);
    if (!cleanIp) return vidQuota;

    // Anti-spoof: always evaluate the higher count across visitorId and IP hash
    const ipQuota = await this.getVisitorQuota(`compose_anon_${cleanIp}`, cleanIp);
    return {
      promptsUsed: Math.max(vidQuota.promptsUsed || 0, ipQuota.promptsUsed || 0),
      lastPromptAt: vidQuota.lastPromptAt || ipQuota.lastPromptAt,
    };
  }

  public async incrementComposeAiQuota(visitorId: string, ipHash?: string): Promise<number> {
    const cleanVid = visitorId && visitorId !== 'anonymous' ? `compose_${visitorId}` : '';
    const cleanIp = ipHash && ipHash !== 'anon' ? `compose_${ipHash}` : '';
    const primaryId = cleanVid || (cleanIp ? `compose_anon_${cleanIp}` : 'compose_anonymous');

    const count = await this.incrementVisitorQuota(primaryId, cleanIp || undefined);
    if (cleanVid && cleanIp) {
      await this.incrementVisitorQuota(`compose_anon_${cleanIp}`, cleanIp);
    }
    return count;
  }

  // ============================================================================
  // Persistent Dynamic UI Cache (gracefully optional if table is not migrated)
  // ============================================================================
  public async getDynamicUiCache(cacheKey: string): Promise<any | null> {
    if (!this.client) return null;
    try {
      const { data, error } = await this.client
        .from('dynamic_ui_cache')
        .select('payload, hit_count, updated_at')
        .eq('cache_key', cacheKey)
        .maybeSingle();

      if (data && !error && data.payload) {
        // Non-blocking hit counter increment
        this.client
          .from('dynamic_ui_cache')
          .update({
            hit_count: (data.hit_count || 1) + 1,
            updated_at: new Date().toISOString(),
          })
          .eq('cache_key', cacheKey)
          .then(() => undefined, () => undefined);
        return data.payload;
      }
    } catch {
      // Table may not exist yet in Supabase Cloud; rely on L1 memory cache silently
    }
    return null;
  }

  public async setDynamicUiCache(
    cacheKey: string,
    intent: string,
    payload: any,
  ): Promise<void> {
    if (!this.client) return;
    try {
      await this.client.from('dynamic_ui_cache').upsert({
        cache_key: cacheKey,
        intent,
        payload,
        updated_at: new Date().toISOString(),
      });
    } catch {
      // Graceful no-op if dynamic_ui_cache table isn't created yet
    }
  }

  // ==============================================================================
  // Arcade Leaderboard & High Score Operations (Packet Runner)
  // ==============================================================================
  public async getArcadeHighScore(): Promise<number> {
    if (this.client) {
      try {
        const { data, error } = await this.client
          .from('arcade_scores')
          .select('score')
          .order('score', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (data && !error && typeof data.score === 'number') {
          this.arcadeHighScoreStore = Math.max(this.arcadeHighScoreStore, data.score);
          return this.arcadeHighScoreStore;
        }
      } catch (err: any) {
        this.logger.warn(`Supabase getArcadeHighScore notice: ${err.message}. Using local store.`);
      }
    }
    return this.arcadeHighScoreStore;
  }

  public async saveArcadeScore(
    score: number,
    playerName: string = 'PacketRunner'
  ): Promise<{ highScore: number; isNewRecord: boolean }> {
    const cleanScore = Math.max(0, Math.min(Math.floor(score), 500000));
    const currentHigh = await this.getArcadeHighScore();
    const isNewRecord = cleanScore > currentHigh;

    if (this.client) {
      try {
        await this.client.from('arcade_scores').insert({
          score: cleanScore,
          player_name: (playerName || 'PacketRunner').slice(0, 40),
        });
      } catch (err: any) {
        this.logger.warn(`Supabase saveArcadeScore notice: ${err.message}. Updated local store.`);
      }
    }

    if (isNewRecord) {
      this.arcadeHighScoreStore = cleanScore;
    }

    return {
      highScore: Math.max(currentHigh, cleanScore),
      isNewRecord,
    };
  }

  // --- AGENT QUERY OBSERVABILITY & TELEMETRY ---
  public async logAgentQuery(log: Omit<AgentQueryLog, 'id' | 'createdAt'>): Promise<void> {
    const entry: AgentQueryLog = {
      ...log,
      createdAt: new Date().toISOString(),
    };

    // Keep in-memory buffer up to 100 entries
    this.queryLogsStore.unshift(entry);
    if (this.queryLogsStore.length > 100) {
      this.queryLogsStore.pop();
    }

    if (this.client) {
      try {
        await this.client.from('agent_queries').insert({
          session_id: entry.sessionId,
          query: entry.query,
          answer_preview: entry.answerPreview ? entry.answerPreview.slice(0, 300) : null,
          selected_tool: entry.selectedTool || 'ask_portfolio_agent',
          provider: entry.provider || 'default',
          is_free_tier: entry.isFreeTier ?? true,
        });
      } catch (err: any) {
        this.logger.warn(`Supabase logAgentQuery notice: ${err.message}. Retained in local store.`);
      }
    }
  }

  public async getAgentQueries(limit = 50): Promise<AgentQueryLog[]> {
    if (this.client) {
      try {
        const { data, error } = await this.client
          .from('agent_queries')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(limit);

        if (data && !error) {
          return data.map((q: any) => ({
            id: q.id,
            sessionId: q.session_id,
            query: q.query,
            answerPreview: q.answer_preview,
            selectedTool: q.selected_tool,
            provider: q.provider,
            isFreeTier: q.is_free_tier,
            createdAt: q.created_at,
          }));
        }
      } catch (err: any) {
        this.logger.warn(`Supabase getAgentQueries notice: ${err.message}. Serving local buffer.`);
      }
    }
    return this.queryLogsStore.slice(0, limit);
  }

  // ==============================================================================
  // Privacy-First Site Visits Analytics
  // ==============================================================================
  public async logSiteVisit(visit: Omit<SiteVisitEntry, 'id' | 'createdAt'>): Promise<void> {
    const entry: SiteVisitEntry = {
      ...visit,
      id: `v-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };

    this.siteVisitsStore.unshift(entry);
    if (this.siteVisitsStore.length > 2000) {
      this.siteVisitsStore.pop();
    }

    if (this.client) {
      try {
        await this.client.from('site_visits').insert({
          path: entry.path,
          referrer_host: entry.referrerHost,
          view_mode: entry.viewMode,
          device_type: entry.deviceType,
          visitor_hash: entry.visitorHash,
        });
      } catch (err: any) {
        this.logger.warn(`Supabase logSiteVisit notice: ${err.message}. Retained in local store.`);
      }
    }
  }

  public async getSiteVisitSummary(days = 30): Promise<SiteVisitSummary> {
    const clampedDays = Math.min(90, Math.max(1, days));
    const sinceIso = new Date(Date.now() - clampedDays * 86400 * 1000).toISOString();
    let rows: SiteVisitEntry[] = this.siteVisitsStore.filter(
      (v) => !v.createdAt || v.createdAt >= sinceIso,
    );

    if (this.client) {
      try {
        const { data, error } = await this.client
          .from('site_visits')
          .select('id, path, referrer_host, view_mode, device_type, visitor_hash, created_at')
          .gte('created_at', sinceIso)
          .order('created_at', { ascending: false })
          .limit(2000);

        if (data && !error) {
          rows = data.map((r: any) => ({
            id: r.id,
            path: r.path || '/',
            referrerHost: r.referrer_host || 'direct',
            viewMode: r.view_mode === 'classic' ? 'classic' : 'ai',
            deviceType: r.device_type === 'mobile' ? 'mobile' : 'desktop',
            visitorHash: r.visitor_hash || 'anon',
            createdAt: r.created_at,
          }));
        }
      } catch (err: any) {
        this.logger.warn(`Supabase getSiteVisitSummary notice: ${err.message}. Serving local buffer.`);
      }
    }

    const todayPrefix = new Date().toISOString().slice(0, 10);
    const sevenDaysAgoIso = new Date(Date.now() - 7 * 86400 * 1000).toISOString();

    const uniqueAll = new Set<string>();
    const uniqueToday = new Set<string>();
    const pageCounts = new Map<string, number>();
    const refCounts = new Map<string, number>();

    let visitsToday = 0;
    let visitsLast7Days = 0;
    let desktop = 0;
    let mobile = 0;
    let ai = 0;
    let classic = 0;

    for (const row of rows) {
      uniqueAll.add(row.visitorHash);
      if (row.createdAt?.startsWith(todayPrefix)) {
        visitsToday += 1;
        uniqueToday.add(row.visitorHash);
      }
      if (!row.createdAt || row.createdAt >= sevenDaysAgoIso) {
        visitsLast7Days += 1;
      }

      pageCounts.set(row.path, (pageCounts.get(row.path) || 0) + 1);
      refCounts.set(row.referrerHost, (refCounts.get(row.referrerHost) || 0) + 1);

      if (row.deviceType === 'mobile') mobile += 1;
      else desktop += 1;

      if (row.viewMode === 'classic') classic += 1;
      else ai += 1;
    }

    const topPages = Array.from(pageCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([path, count]) => ({ path, count }));

    const topReferrers = Array.from(refCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([referrerHost, count]) => ({ referrerHost, count }));

    return {
      days: clampedDays,
      totalVisits: rows.length,
      uniqueVisitors: uniqueAll.size,
      visitsToday,
      uniqueToday: uniqueToday.size,
      visitsLast7Days,
      topPages,
      topReferrers,
      deviceBreakdown: { desktop, mobile },
      viewModeBreakdown: { ai, classic },
      recentVisits: rows.slice(0, 12).map((r) => ({
        path: r.path,
        referrerHost: r.referrerHost,
        viewMode: r.viewMode,
        deviceType: r.deviceType,
        createdAt: r.createdAt || new Date().toISOString(),
      })),
    };
  }
}
