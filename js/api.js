const API = {
  BASE_URL: "php/",

  async register(user) {
    try {
      const res = await fetch(this.BASE_URL + "register.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user)
      });
      return await res.json();
    } catch (error) {
      console.error("Register API Error:", error);
      return { success: false, message: "Error connecting to server" };
    }
  },

  async login(data) {
    try {
      const res = await fetch(this.BASE_URL + "login.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      return await res.json();
    } catch (error) {
      console.error("Login API Error:", error);
      return { success: false, message: "Login failed" };
    }
  },

  async getPosts(userId = 0, profileUserId = 0) {
    try {
      const res = await fetch(`${this.BASE_URL}get_posts.php?user_id=${userId}&profile_user_id=${profileUserId}&_t=${Date.now()}`);
      return await res.json();
    } catch (error) {
      console.error("Get Posts Error:", error);
      return [];
    }
  },

  async getLikedPosts(userId = 0, profileUserId = 0) {
    try {
      const res = await fetch(`${this.BASE_URL}get_liked_posts.php?user_id=${userId}&profile_user_id=${profileUserId}&_t=${Date.now()}`);
      return await res.json();
    } catch (error) {
      console.error("Get Liked Posts Error:", error);
      return [];
    }
  },

  async createPost(post) {
    try {
      const res = await fetch(this.BASE_URL + "create_post.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(post)
      });
      return await res.json();
    } catch (error) {
      console.error("Create Post Error:", error);
      return { success: false, message: "Error creating post" };
    }
  },

  async getPost(postId) {
    try {
      const res = await fetch(`${this.BASE_URL}get_post.php?post_id=${postId}&_t=${Date.now()}`);
      return await res.json();
    } catch (error) {
      console.error("Get Post Error:", error);
      return { success: false, message: "Error fetching post" };
    }
  },

  async updatePost(post) {
    try {
      const res = await fetch(this.BASE_URL + "update_post.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(post)
      });
      return await res.json();
    } catch (error) {
      console.error("Update Post Error:", error);
      return { success: false, message: "Error updating post" };
    }
  },

  async deletePost(postId, userId) {
    try {
      const res = await fetch(this.BASE_URL + "delete_post.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ post_id: postId, user_id: userId })
      });
      return await res.json();
    } catch (error) {
      console.error("Delete Post Error:", error);
      return { success: false, message: "Error deleting post" };
    }
  },

  async getCommunities() {
    try {
      const res = await fetch(`${this.BASE_URL}get_communities.php?_t=${Date.now()}`);
      return await res.json();
    } catch (error) {
      console.error("Get Communities Error:", error);
      return [];
    }
  },

  async createCommunity(data) {
    try {
      const res = await fetch(this.BASE_URL + "create_community.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      return await res.json();
    } catch (error) {
      console.error("Create Community Error:", error);
      return { success: false, message: "Error creating community" };
    }
  },

  async reactPost(data) {
    try {
      const res = await fetch(this.BASE_URL + "react_post.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      return await res.json();
    } catch (error) {
      console.error("React Post Error:", error);
      return { success: false, message: "Error reacting to post" };
    }
  },

  async addComment(data) {
    try {
      const res = await fetch(this.BASE_URL + "add_comment.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      return await res.json();
    } catch (error) {
      console.error("Add Comment Error:", error);
      return { success: false, message: "Error adding comment" };
    }
  },

  async getComments(postId) {
    try {
      const res = await fetch(`${this.BASE_URL}get_comments.php?post_id=${postId}`);
      return await res.json();
    } catch (error) {
      console.error("Get Comments Error:", error);
      return { success: false, comments: [] };
    }
  },

  async getUserProfile(userId, callerId = 0) {
    try {
      const res = await fetch(`${this.BASE_URL}get_user_profile.php?user_id=${userId}&caller_id=${callerId}&_t=${Date.now()}`);
      return await res.json();
    } catch (error) {
      console.error("Get User Profile Error:", error);
      return { success: false };
    }
  },

  async toggleFollow(followerId, followingId) {
    try {
      const res = await fetch(`${this.BASE_URL}follow_user.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ follower_id: followerId, following_id: followingId })
      });
      return await res.json();
    } catch (error) {
      console.error("Follow Error:", error);
      return { success: false };
    }
  },

  async updateProfile(data) {
    try {
      const res = await fetch(this.BASE_URL + "update_profile.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      return await res.json();
    } catch (error) {
      console.error("Update Profile Error:", error);
      return { success: false, message: "Error updating profile" };
    }
  }
};
