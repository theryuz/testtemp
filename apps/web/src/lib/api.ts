const API_BASE_URL = 'http://localhost:3333';

class ApiService {
  private getAuthToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getAuthToken();
    const url = `${API_BASE_URL}${endpoint}`;

    const headers: Record<string, string> = {
      ...(token && { Authorization: `Bearer ${token}` }),
    };

    // Only add headers for requests with body or non-DELETE methods
    if (options.method !== 'DELETE') {
      headers['Accept'] = 'application/json';
      headers['Cache-Control'] = 'no-cache';
      
      if (options.body) {
        headers['Content-Type'] = 'application/json';
      }
    }

    const config: RequestInit = {
      headers: {
        ...headers,
        ...options.headers,
      },
      mode: 'cors',
      credentials: 'omit',
      ...options,
    };

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const response = await fetch(url, {
        ...config,
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Handle 204 No Content responses
      if (response.status === 204) {
        return null as T;
      }

      return response.json();
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Request timeout - please check your connection');
        }
        throw new Error(`Network error: ${error.message}`);
      }
      throw error;
    }
  }

  // Auth endpoints
  async login(email: string, password: string) {
    return this.request<{ token: string }>('/sessions/password', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  // User profile endpoints
  async getProfile() {
    return this.request<{
      user: {
        id: string;
        name: string;
        email: string;
        phone?: string;
        avatarUrl?: string;
        age?: number;
        profilePublic: boolean;
        createdAt: string;
        graduations: Array<{
          id: string;
          beltColor: string;
          graduatedAt: string;
          modality: {
            name: string;
          };
        }>;
        institutions: Array<{
          id: string;
          name: string;
          role: string;
        }>;
        badges: Array<{
          id: string;
          name: string;
          description: string;
          category: string;
          color: string;
        }>;
      };
    }>('/profile');
  }

  async updateProfile(data: { 
    name?: string; 
    avatarUrl?: string;
    phone?: string;
    age?: number;
    profilePublic?: boolean;
  }) {
    return this.request('/profile/update', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Dashboard endpoints
  async getDashboardStats() {
    return this.request<{
      stats: {
        totalOrganizations: number;
        totalMembers: number;
        totalTeams: number;
        activeMembers: number;
        inactiveMembers: number;
      };
    }>('/dashboard/stats');
  }

  // Organizations endpoints
  async getOrganizations() {
    return this.request<{
      organizations: Array<{
        id: string;
        name: string;
        slug: string;
        avatarUrl: string | null;
        role: string;
      }>;
    }>('/organizations');
  }

  async createOrganization(data: {
    name: string;
    domain?: string;
    shouldAttachUsersByDomain?: boolean;
  }) {
    return this.request('/organizations', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getOrganization(slug: string) {
    return this.request<{
      organization: {
        id: string;
        name: string;
        slug: string;
        domain: string | null;
        shouldAttachUsersByDomain: boolean;
        avatarUrl: string | null;
        createdAt: string;
        updatedAt: string;
        ownerId: string;
      };
    }>(`/organizations/${slug}`);
  }

  async updateOrganization(
    slug: string,
    data: {
      name?: string;
      domain?: string;
      shouldAttachUsersByDomain?: boolean;
    }
  ) {
    return this.request(`/organizations/${slug}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteOrganization(slug: string) {
    return this.request(`/organizations/${slug}`, {
      method: 'DELETE',
    });
  }

  // Members endpoints
  async getMembers(slug: string) {
    return this.request<{
      members: Array<{
        id: string;
        role: string;
        userId: string;
        name: string | null;
        email: string;
        avatarUrl: string | null;
        beltColor: string | null;
      }>;
    }>(`/organizations/${slug}/members`);
  }

  async updateMember(
    slug: string,
    memberId: string,
    data: { role?: string; beltColor?: string }
  ) {
    return this.request(`/organizations/${slug}/members/${memberId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async removeMember(slug: string, memberId: string) {
    return this.request(`/organizations/${slug}/members/${memberId}`, {
      method: 'DELETE',
    });
  }

  // Teams endpoints
  async getTeams(slug: string) {
    return this.request<{
      teams: Array<{
        id: string;
        name: string;
        description: string;
        slug: string;
        startTime: string;
        endTime: string;
        weekdays: string[];
        createdAt: string;
        updatedAt: string;
        organizationId: string;
        ownerId: string;
      }>;
    }>(`/organizations/${slug}/teams`);
  }

  async createTeam(
    slug: string,
    data: {
      name: string;
      description: string;
      startTime: string;
      endTime: string;
      weekdays: string[];
    }
  ) {
    return this.request(`/organizations/${slug}/teams`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getTeam(slug: string, teamId: string) {
    return this.request<{
      team: {
        id: string;
        name: string;
        description: string;
        slug: string;
        startTime: string;
        endTime: string;
        weekdays: string[];
        organizationId: string;
        createdAt: string;
        updatedAt: string;
        members: Array<{
          id: string;
          memberId: string;
          teamId: string;
          joinedAt: string;
          member: {
            id: string;
            beltColor: string | null;
            user: {
              id: string;
              name: string | null;
              email: string;
              avatarUrl: string | null;
            };
          };
        }>;
      };
    }>(`/organizations/${slug}/teams/${teamId}`);
  }

  async updateTeam(
    slug: string,
    teamId: string,
    data: {
      name?: string;
      description?: string;
      startTime?: string;
      endTime?: string;
      weekdays?: string[];
    }
  ) {
    return this.request(`/organizations/${slug}/teams/${teamId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteTeam(slug: string, teamId: string) {
    return this.request(`/organizations/${slug}/teams/${teamId}`, {
      method: 'DELETE',
    });
  }

  async addMemberToTeam(
    slug: string,
    teamId: string,
    data: { memberId: string }
  ) {
    return this.request(`/organizations/${slug}/teams/${teamId}/members`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async removeMemberFromTeam(
    slug: string,
    teamId: string,
    memberId: string
  ) {
    return this.request(
      `/organizations/${slug}/teams/${teamId}/members/${memberId}`,
      {
        method: 'DELETE',
      }
    );
  }

  async updateMemberBelt(
    slug: string,
    teamId: string,
    memberId: string,
    data: { beltColor: string }
  ) {
    return this.request(
      `/organizations/${slug}/teams/${teamId}/members/${memberId}/belt`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    );
  }

  // Invites endpoints
  async getInvites(slug: string) {
    return this.request<{
      invites: Array<{
        id: string;
        role: string;
        email: string;
        createdAt: string;
        author: {
          id: string;
          name: string | null;
        } | null;
      }>;
    }>(`/organizations/${slug}/invites`);
  }

  async createInvite(
    slug: string,
    data: { email: string; role: string }
  ) {
    return this.request(`/organizations/${slug}/invites`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async revokeInvite(slug: string, inviteId: string) {
    return this.request(`/organizations/${slug}/invites/${inviteId}`, {
      method: 'DELETE',
    });
  }

  async getPendingInvites() {
    return this.request<{
      invites: Array<{
        id: string;
        role: string;
        email: string;
        createdAt: string;
        author: {
          id: string;
          name: string | null;
        } | null;
        organization: {
          name: string;
        };
      }>;
    }>('/pending-invites');
  }

  async acceptInvite(inviteId: string) {
    return this.request(`/invites/${inviteId}/accept`, {
      method: 'PATCH',
    });
  }

  async rejectInvite(inviteId: string) {
    return this.request(`/invites/${inviteId}/reject`, {
      method: 'PATCH',
    });
  }

  // Educational modules endpoints
  async getEducationalModules(modalityId: string) {
    return this.request<{
      modules: Array<{
        id: string;
        title: string;
        description: string;
        requiredLevel: string;
        orderIndex: number;
        lessons: Array<{
          id: string;
          title: string;
          orderIndex: number;
          isCompleted: boolean;
          hasVideo: boolean;
        }>;
        isUnlocked: boolean;
        progress: {
          completedLessons: number;
          totalLessons: number;
          percentage: number;
        };
      }>;
    }>(`/educational-modules/${modalityId}`);
  }

  async getLesson(lessonId: string) {
    return this.request<{
      lesson: {
        id: string;
        title: string;
        content: string;
        orderIndex: number;
      };
    }>(`/lessons/${lessonId}`);
  }

  // Chat endpoints
  async getChats(params?: string) {
    const url = params ? `/chats?${params}` : '/chats';
    return this.request<{
      chats: Array<{
        id: string;
        name: string | null;
        description: string | null;
        type: 'PRIVATE' | 'GROUP' | 'INSTITUTION' | 'MODALITY';
        avatarUrl: string | null;
        lastMessageAt: string | null;
        createdAt: string;
        participants: Array<{
          id: string;
          userId: string;
          role: 'ADMIN' | 'MEMBER';
          joinedAt: string;
          user: {
            id: string;
            name: string;
            avatarUrl: string | null;
          };
        }>;
        lastMessage: {
          id: string;
          content: string;
          type: 'text' | 'image' | 'file';
          createdAt: string;
          sender: {
            id: string;
            name: string;
            avatarUrl: string | null;
          };
        } | null;
        unreadCount: number;
      }>;
    }>(url);
  }

  // Evaluations endpoints
  async getEvaluations(modalityId: string, params?: string) {
    const url = params ? `/evaluations/${modalityId}?${params}` : `/evaluations/${modalityId}`;
    return this.request<{
      evaluations: Array<{
        id: string;
        title: string;
        description: string | null;
        evaluationType: 'GRADUATION' | 'PERFORMANCE' | 'TECHNIQUE' | 'KNOWLEDGE';
        maxScore: number;
        passingScore: number;
        isActive: boolean;
        createdAt: string;
        createdBy: {
          id: string;
          name: string;
          email: string;
        };
        criteria: Array<{
          id: string;
          name: string;
          description: string | null;
          weight: number;
          maxPoints: number;
          evaluationScale: 'NUMERIC' | 'LETTER' | 'PASS_FAIL' | 'CUSTOM';
          orderIndex: number;
        }>;
        _count: {
          results: number;
        };
      }>;
    }>(url);
  }

  async createEvaluation(data: {
    title: string;
    description?: string;
    evaluationType: 'GRADUATION' | 'PERFORMANCE' | 'TECHNIQUE' | 'KNOWLEDGE';
    modalityId: string;
    maxScore: number;
    passingScore: number;
    criteria: Array<{
      name: string;
      description?: string;
      weight: number;
      maxPoints: number;
      evaluationScale: 'NUMERIC' | 'LETTER' | 'PASS_FAIL' | 'CUSTOM';
    }>;
  }) {
    return this.request('/evaluations', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateEvaluation(evaluationId: string, data: {
    title?: string;
    description?: string;
    evaluationType?: 'GRADUATION' | 'PERFORMANCE' | 'TECHNIQUE' | 'KNOWLEDGE';
    maxScore?: number;
    passingScore?: number;
    isActive?: boolean;
  }) {
    return this.request(`/evaluations/${evaluationId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteEvaluation(evaluationId: string) {
    return this.request(`/evaluations/${evaluationId}`, {
      method: 'DELETE',
    });
  }

  async getEvaluationResults(evaluationId: string, params?: string) {
    const url = params ? `/evaluation-results/${evaluationId}?${params}` : `/evaluation-results/${evaluationId}`;
    return this.request(url);
  }

  async createEvaluationResult(data: {
    evaluationId: string;
    studentId: string;
    criteriaScores: Array<{
      criterionId: string;
      score: number;
      scaleValue?: string;
      comments?: string;
    }>;
    overallComments?: string;
  }) {
    return this.request('/evaluation-results', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Attendance endpoints
  async getAttendance(organizationSlug: string, classId: string, params?: {
    startDate?: string;
    endDate?: string;
    studentId?: string;
  }) {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.studentId) queryParams.append('studentId', params.studentId);
    
    const url = `/organizations/${organizationSlug}/classes/${classId}/attendance${
      queryParams.toString() ? `?${queryParams.toString()}` : ''
    }`;
    
    return this.request<{
      attendance: Array<{
        id: string;
        date: string;
        present: boolean;
        notes: string | null;
        createdAt: string;
        student: {
          id: string;
          name: string | null;
          email: string;
          avatarUrl: string | null;
        };
      }>;
    }>(url);
  }

  async createAttendance(organizationSlug: string, classId: string, data: {
    attendanceRecords: Array<{
      studentId: string;
      present: boolean;
      notes?: string;
    }>;
    date: string;
  }) {
    return this.request<{
      message: string;
      recordsCreated: number;
    }>(`/organizations/${organizationSlug}/classes/${classId}/attendance`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Classes endpoints
  async getClasses(organizationSlug: string, modalityId?: string) {
    const url = modalityId 
      ? `/organizations/${organizationSlug}/classes?modalityId=${modalityId}`
      : `/organizations/${organizationSlug}/classes`;
    
    return this.request<{
      classes: Array<{
        id: string;
        name: string;
        description: string | null;
        schedule: string | null;
        maxStudents: number | null;
        isActive: boolean;
        createdAt: string;
        instructor: {
          id: string;
          name: string | null;
          email: string;
          avatarUrl: string | null;
        };
        modality: {
          id: string;
          name: string;
          description: string | null;
        };
        _count: {
          classStudents: number;
        };
      }>;
    }>(url);
  }

  async getClass(organizationSlug: string, classId: string) {
    return this.request<{
      class: {
        id: string;
        name: string;
        description: string | null;
        schedule: string | null;
        maxStudents: number | null;
        isActive: boolean;
        createdAt: string;
        instructor: {
          id: string;
          name: string | null;
          email: string;
          avatarUrl: string | null;
        };
        modality: {
          id: string;
          name: string;
          description: string | null;
        };
        students: Array<{
          id: string;
          name: string | null;
          email: string;
          avatarUrl: string | null;
          joinedAt: string;
        }>;
      };
    }>(`/organizations/${organizationSlug}/classes/${classId}`);
  }

  async createClass(organizationSlug: string, data: {
    name: string;
    description?: string;
    schedule?: string;
    maxStudents?: number;
    modalityId: string;
    instructorId?: string;
  }) {
    return this.request<{
      class: {
        id: string;
        name: string;
        description: string | null;
        schedule: string | null;
        maxStudents: number | null;
        isActive: boolean;
        createdAt: string;
      };
    }>(`/organizations/${organizationSlug}/classes`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateClass(organizationSlug: string, classId: string, data: {
    name?: string;
    description?: string;
    schedule?: string;
    maxStudents?: number;
    instructorId?: string;
    isActive?: boolean;
  }) {
    return this.request<{
      class: {
        id: string;
        name: string;
        description: string | null;
        schedule: string | null;
        maxStudents: number | null;
        isActive: boolean;
        updatedAt: string;
      };
    }>(`/organizations/${organizationSlug}/classes/${classId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteClass(organizationSlug: string, classId: string) {
    return this.request(`/organizations/${organizationSlug}/classes/${classId}`, {
      method: 'DELETE',
    });
  }

  async addStudentToClass(organizationSlug: string, classId: string, studentId: string) {
    return this.request(`/organizations/${organizationSlug}/classes/${classId}/students`, {
      method: 'POST',
      body: JSON.stringify({ studentId }),
    });
  }

  async removeStudentFromClass(organizationSlug: string, classId: string, studentId: string) {
    return this.request(`/organizations/${organizationSlug}/classes/${classId}/students/${studentId}`, {
      method: 'DELETE',
    });
  }
}

export const apiService = new ApiService();