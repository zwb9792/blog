<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { asset } from '../asset.js';

/* ---------- 导航 ---------- */
const navItems = [
  { label: 'Home', hash: '#home' },
  { label: 'About', hash: '#about' },
  { label: 'Services', hash: '#services' },
  { label: 'Experience', hash: '#work' },
  { label: 'Portfolio', hash: '#port' },
  { label: 'Blog', hash: '#blogs' },
  { label: 'Contact', hash: '#contact' }
];
const menuOpen = ref(false);
function scrollTo(hash) {
  menuOpen.value = false;
  const el = document.querySelector(hash);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

/* ---------- About 轮播（替代 owl.carousel） ---------- */
const slideIndex = ref(0);
const slideCount = 3;
let slideTimer = null;

/* ---------- 作品集 Tab（替代 easyResponsiveTabs） ---------- */
const tabs = [
  { key: 'all', label: 'ALL' },
  { key: 'web', label: 'WEB DESIGN' },
  { key: 'mobile', label: 'MOBILE UI' },
  { key: 'illustrations', label: 'ILLUSTRATIONS' }
];
const activeTab = ref('all');
const works = [
  { title: '我的个人简历', desc: '前端工程师简历模板，fullpage个人简历模板', img: asset('/images/pic4.jpg'), href: 'resume', cats: ['all'] },
  { title: '杭州思漫奇文化', desc: '动画、响应式、PC端、移动端', img: asset('/images/pic5.jpg'), href: 'myProject', cats: ['all'] },
  { title: '途牛移动端', desc: '手机途牛页面', img: asset('/images/pic9.jpg'), href: 'tuniu', cats: ['all', 'mobile'] },
  { title: '豆瓣音乐', desc: '豆瓣音乐，调用其API接口传数据', img: asset('/images/pic6.jpg'), href: 'music', cats: ['all', 'mobile'] },
  { title: '五一E起游移动端', desc: '景区评分，上传图片、视频', img: asset('/images/pic10.jpg'), href: 'mobile', cats: ['all', 'web', 'mobile', 'illustrations'] },
  { title: '微信飞机大战', desc: '仿微信飞机大战', img: asset('/images/pic11.jpg'), href: 'game_plane', cats: ['all', 'web', 'mobile', 'illustrations'] },
  { title: '暂无', desc: '待上传', img: asset('/images/pic13.jpg'), href: '', cats: ['all', 'web', 'illustrations'] },
  { title: '暂无', desc: '待上传', img: asset('/images/pic14.jpg'), href: '', cats: ['all'] }
];
const filteredWorks = computed(() => works.filter((w) => w.cats.includes(activeTab.value)));

/* ---------- 博客弹窗（替代 bootstrap modal） ---------- */
const modalOpen = ref(false);

/* ---------- 联系表单 ---------- */
const form = ref({ name: '', email: '', phone: '', message: '' });
const sent = ref(false);
let sentTimer = null;
function submitForm() {
  sent.value = true;
  clearTimeout(sentTimer);
  sentTimer = setTimeout(() => (sent.value = false), 3000);
  form.value = { name: '', email: '', phone: '', message: '' };
}

/* ---------- 回到顶部 ---------- */
const showTop = ref(false);
function onScroll() {
  showTop.value = window.scrollY > 300;
}

/* ---------- 门户样式注入（仅挂载期间生效） ---------- */
const cssLinks = [
  asset('/css/bootstrap.css'),
  asset('/css/style.css'),
  asset('/css/font-awesome.css'),
  asset('/css/owl.carousel.css')
];

/* ---------- 鼠标粒子 canvas ---------- */
const canvasRef = ref(null);
let canvasTimer = null;
function startCanvas() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const circles = [];
  function Circle(x, y, r) {
    this.x = x;
    this.y = y;
    this.r = r;
    this.color =
      'rgb(' + (parseInt(Math.random() * 240, 10) + 9) + ',' + (parseInt(Math.random() * 220, 10) + 18) + ',203)';
    this.dx = Math.random() * 12 - 7;
    this.dy = Math.random() * 12 - 7;
    circles.push(this);
  }
  Circle.prototype.render = function () {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2, true);
    ctx.fillStyle = this.color;
    ctx.fill();
  };
  Circle.prototype.update = function () {
    this.x += this.dx;
    this.y += this.dy;
    this.r--;
    if (this.r < 0) {
      const i = circles.indexOf(this);
      if (i > -1) circles.splice(i, 1);
      return false;
    }
    return true;
  };
  const onMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) return;
    new Circle(e.clientX - rect.left, e.clientY - rect.top, 30);
  };
  window.addEventListener('mousemove', onMove);
  canvasTimer = setInterval(() => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < circles.length; i++) {
      circles[i].update() && circles[i].render();
    }
  }, 20);
  onUnmounted(() => {
    window.removeEventListener('mousemove', onMove);
    clearInterval(canvasTimer);
  });
}

/* ---------- 点击爱心特效 ---------- */
let heartsCleanup = null;
function startHearts() {
  const style = document.createElement('style');
  style.dataset.hearts = '1';
  style.textContent =
    '.heart{width:10px;height:10px;position:fixed;background:#f00;transform:rotate(45deg);pointer-events:none;}.heart:after,.heart:before{content:"";width:inherit;height:inherit;background:inherit;border-radius:50%;position:fixed;}.heart:after{top:-5px;}.heart:before{left:-5px;}';
  document.head.appendChild(style);

  const hearts = [];
  let alive = true;
  const prevClick = window.onclick;
  window.onclick = function (e) {
    prevClick && prevClick.call(this, e);
    const el = document.createElement('div');
    el.className = 'heart';
    hearts.push({
      el,
      x: e.clientX - 5,
      y: e.clientY - 5,
      scale: 1,
      alpha: 1,
      color: 'rgb(' + ~~(255 * Math.random()) + ',' + ~~(255 * Math.random()) + ',' + ~~(255 * Math.random()) + ')'
    });
    document.body.appendChild(el);
  };
  function loop() {
    if (!alive) return;
    for (let i = hearts.length - 1; i >= 0; i--) {
      const h = hearts[i];
      if (h.alpha <= 0) {
        h.el.remove();
        hearts.splice(i, 1);
      } else {
        h.y--;
        h.scale += 0.004;
        h.alpha -= 0.013;
        h.el.style.cssText =
          'left:' + h.x + 'px;top:' + h.y + 'px;opacity:' + h.alpha + ';transform:scale(' + h.scale + ',' + h.scale + ') rotate(45deg);background:' + h.color + ';z-index:99999';
      }
    }
    requestAnimationFrame(loop);
  }
  loop();
  heartsCleanup = () => {
    alive = false;
    window.onclick = prevClick;
    style.remove();
    hearts.forEach((h) => h.el.remove());
  };
}

/* ---------- 禁止选中/复制（仅门户页） ---------- */
let prevSelect = null;
let prevCopy = null;

onMounted(() => {
  cssLinks.forEach((href) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.dataset.portal = '1';
    document.head.appendChild(link);
  });
  window.addEventListener('scroll', onScroll);
  slideTimer = setInterval(() => (slideIndex.value = (slideIndex.value + 1) % slideCount), 4000);
  startCanvas();
  startHearts();
  prevSelect = document.body.onselectstart;
  prevCopy = document.body.oncopy;
  document.body.onselectstart = () => false;
  document.body.oncopy = () => false;
});

onUnmounted(() => {
  document.querySelectorAll('link[data-portal]').forEach((l) => l.remove());
  window.removeEventListener('scroll', onScroll);
  clearInterval(slideTimer);
  clearTimeout(sentTimer);
  heartsCleanup && heartsCleanup();
  document.body.onselectstart = prevSelect;
  document.body.oncopy = prevCopy;
});
</script>

<template>
  <div class="portal-page">
    <!-- header -->
    <div id="home" class="header">
      <div class="container">
        <div class="top-header">
          <div class="top-nav">
            <div class="navigation">
              <div class="logo">
                <h1><RouterLink to="/"><span>P</span>REFACE</RouterLink></h1>
              </div>
              <div class="navigation-right">
                <span class="menu" @click="menuOpen = !menuOpen"><img :src="asset('/images/menu.png')" alt="menu" /></span>
                <nav class="link-effect-3" id="link-effect-3">
                  <ul class="nav1 nav nav-wil" :style="menuOpen ? { display: 'block' } : undefined">
                    <li v-for="(n, i) in navItems" :key="n.hash" :class="{ active: i === 0 }">
                      <a :data-hover="n.label" :href="n.hash" @click.prevent="scrollTo(n.hash)">{{ n.label }}</a>
                    </li>
                    <li>
                      <RouterLink data-hover="Member" to="/member">Member</RouterLink>
                    </li>
                  </ul>
                </nav>
              </div>
              <div class="clearfix"></div>
            </div>
          </div>
          <div class="banner-info">
            <div class="col-md-7 header-right">
              <h1>Hi !</h1>
              <h6>UX &amp; UI Designer</h6>
              <ul class="address">
                <li>
                  <ul class="address-text">
                    <li><b>NAME</b></li>
                    <li>I'M Vincent</li>
                  </ul>
                </li>
                <li>
                  <ul class="address-text">
                    <li><b>D.O.B</b></li>
                    <li>19-11-1991</li>
                  </ul>
                </li>
                <li>
                  <ul class="address-text">
                    <li><b>PHONE</b></li>
                    <li>135 5361 3860</li>
                  </ul>
                </li>
                <li>
                  <ul class="address-text">
                    <li><b>ADDRESS</b></li>
                    <li>广州黄埔区大沙北路豫章苑</li>
                  </ul>
                </li>
                <li>
                  <ul class="address-text">
                    <li><b>E-MAIL</b></li>
                    <li><a href="mailto:zwb9792@163.com">zwb9792@163.com</a></li>
                  </ul>
                </li>
                <li>
                  <ul class="address-text">
                    <li><b>WEBSITE</b></li>
                    <li><a href="resume/">https://zwb9792.github.io/resume/</a></li>
                  </ul>
                </li>
              </ul>
            </div>
            <div class="col-md-5 header-left">
              <img :src="asset('/images/img1.jpg')" alt="Vincent" />
            </div>
            <div class="clearfix"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- about -->
    <div id="about" class="about">
      <div class="col-md-6 about-left">
        <div id="owl-demo1" class="owl-carousel owl-carousel2">
          <div class="item" :class="{ active: slideIndex === 0 }">
            <div class="about-left-grid">
              <h2>Hi! I'm <span>Vincent</span></h2>
              <p>
                深度互联网从业人员，对互联网保持高度的敏感性和关注度，熟悉产品开发流程，有很强的产品规划、需求分析、交互设计能力，善于沟通，贴近用户。<br />
                为人诚恳，热衷于学习新技能新知识，包括前端与非前端。为人和善，能够和谐处理好与同事的关系，善于与人合作，衷情于互联网技术应用；
                <br />
                希望找到一个更好的发展平台，充分发挥自己的优势，共同努力成就一番事业。
              </p>
              <ul>
                <li><a class="a-btn-a" href="#port" @click.prevent="scrollTo('#port')">My Work</a></li>
                <li><a class="a-btn-h" href="#contact" @click.prevent="scrollTo('#contact')">Hire Me</a></li>
              </ul>
            </div>
          </div>
          <div class="item" :class="{ active: slideIndex === 1 }">
            <div class="about-left-grid">
              <h2>Hi! I'm <span>Vincent</span></h2>
              <p>
                Lorems ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et
                dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip
                ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu
                fugiat nulla pariatur.
              </p>
              <ul>
                <li><a class="a-btn-a" href="#port" @click.prevent="scrollTo('#port')">My Work</a></li>
                <li><a class="a-btn-h" href="#contact" @click.prevent="scrollTo('#contact')">Hire Me</a></li>
              </ul>
            </div>
          </div>
          <div class="item" :class="{ active: slideIndex === 2 }">
            <div class="about-left-grid">
              <h2>Hi! I'm <span>Vincent</span></h2>
              <p>
                Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et
                dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip
                ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu
                fugiat nulla pariatur.
              </p>
              <ul>
                <li><a class="a-btn-a" href="#port" @click.prevent="scrollTo('#port')">My Work</a></li>
                <li><a class="a-btn-h" href="#contact" @click.prevent="scrollTo('#contact')">Hire Me</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div class="portal-dots">
          <span
            v-for="i in slideCount"
            :key="i"
            :class="{ active: slideIndex === i - 1 }"
            @click="slideIndex = i - 1"
          ></span>
        </div>
      </div>
      <div class="col-md-6 about-right"></div>
      <div class="clearfix"></div>
    </div>

    <!-- services -->
    <div id="services" class="services">
      <div class="container">
        <div class="service-head one text-center">
          <h4>WHAT I DO</h4>
          <h3>我的 <span>技术</span></h3>
          <span class="border two"></span>
        </div>
        <div class="wthree_about_right_grids w3l-agile">
          <div class="col-md-6 wthree_about_right_grid">
            <div class="col-xs-4 wthree_about_right_grid_left">
              <div class="hvr-rectangle-in"><i class="glyphicon glyphicon-pencil"></i></div>
            </div>
            <div class="col-xs-8 wthree_about_right_grid_right">
              <h4>Web MAKE</h4>
              <p>
                精通HTML、CSS和Javascript的网页开发技术<br />
                熟练Javascript脚本语言的面向对象写法，并经常用于封装一些简单的插件或功能<br />
                熟练掌握主流web类库和响应式框架 如JQuery，bootstrap ，React.js等
              </p>
            </div>
            <div class="clearfix"></div>
          </div>
          <div class="col-md-6 wthree_about_right_grid">
            <div class="col-xs-4 wthree_about_right_grid_left">
              <div class="hvr-rectangle-in"><i class="glyphicon glyphicon-cog"></i></div>
            </div>
            <div class="col-xs-8 wthree_about_right_grid_right">
              <h4>Web Design</h4>
              <p>
                熟练使用HBuilder、sass、Notepad++等编辑器<br />
                熟练运用Photoshop软件对设计图进行切图等操作<br /><br /><br />
              </p>
            </div>
            <div class="clearfix"></div>
          </div>
          <div class="col-md-6 wthree_about_right_grid">
            <div class="col-xs-4 wthree_about_right_grid_left">
              <div class="hvr-rectangle-in"><i class="glyphicon glyphicon-leaf"></i></div>
            </div>
            <div class="col-xs-8 wthree_about_right_grid_right">
              <h4>DATA Rendering</h4>
              <p>熟练DOM、BOM操作; 通过ajax和jsonp实现前端与后台进行数据交互渲染页面</p>
            </div>
            <div class="clearfix"></div>
          </div>
          <div class="col-md-6 wthree_about_right_grid">
            <div class="col-xs-4 wthree_about_right_grid_left">
              <div class="hvr-rectangle-in"><i class="glyphicon glyphicon-gift"></i></div>
            </div>
            <div class="col-xs-8 wthree_about_right_grid_right">
              <h4>Web Team</h4>
              <p>熟悉github与git的多人协助开发</p>
            </div>
            <div class="clearfix"></div>
          </div>
          <div class="clearfix"></div>
        </div>
      </div>
    </div>

    <!-- work experience -->
    <div id="work" class="work">
      <div class="container">
        <div class="service-head text-center">
          <h4>WHAT I DID</h4>
          <h3>我的 <span>经验</span></h3>
          <span class="border one"></span>
        </div>
        <div class="time-main w3l-agile">
          <div class="col-md-6 year-info">
            <ul class="year">
              <li>2018</li>
              <li>2017</li>
              <li>2016</li>
              <li>2015</li>
              <li>2014</li>
              <div class="clearfix"></div>
            </ul>
          </div>
          <ul class="col-md-6 timeline">
            <li>
              <div class="timeline-badge info"><i class="glyphicon glyphicon-briefcase"></i></div>
              <div class="timeline-panel">
                <div class="timeline-heading">
                  <h4 class="timeline-title">广东信拓网络公司科技有限公司</h4>
                </div>
                <div class="timeline-body">
                  <p>
                    1.广东网站建设，深圳网站建设，韶关网站建设<br />
                    2.持续三年无售后投诉，600家客户共同见证！<br />
                    3.专注于网站建设，网络营销，网站设计，网站推广，手机网站建设,手机APP开发，微信营销等业务<br />
                  </p>
                </div>
              </div>
            </li>
            <li>
              <div class="timeline-badge primary"><i class="glyphicon glyphicon-briefcase"></i></div>
              <div class="timeline-panel">
                <div class="timeline-heading">
                  <h4 class="timeline-title">广州多聚互联科技有限公司</h4>
                </div>
                <div class="timeline-body">
                  <p>
                    1.《超级俱乐部》APP开发<br />
                    2.产品-设计-前端-ios、安卓-后台（服务器）-测试<br />
                    3.APP的版本升级<br />
                    4.修改bug，完善其功能
                  </p>
                </div>
              </div>
            </li>
            <li>
              <div class="timeline-badge danger"><i class="glyphicon glyphicon-briefcase"></i></div>
              <div class="timeline-panel">
                <div class="timeline-heading">
                  <h4 class="timeline-title">东莞浩智网络科技有限公司</h4>
                </div>
                <div class="timeline-body">
                  <p>
                    1.配合UI搭建网页框架，实现页面动态交互效果。<br />
                    2.PC端页面和手机端页面的整体效果。<br />
                    3.页面的维护，包括代码的调试、bug修复、解决浏览器兼容问题。<br />
                    4.与后台PHP进行数据交互，动态渲染页面，实时更新页面。
                  </p>
                </div>
              </div>
            </li>
            <li>
              <div class="timeline-badge success"><i class="glyphicon glyphicon-briefcase"></i></div>
              <div class="timeline-panel">
                <div class="timeline-heading">
                  <h4 class="timeline-title">COMPANY NAME</h4>
                </div>
                <div class="timeline-body">
                  <p>
                    Lorem ipsum dolor sit amet.Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis
                    voluptatibus maiores alias consequatur aut perferendis doloribus
                  </p>
                </div>
              </div>
            </li>
            <li>
              <div class="timeline-badge pass"><i class="glyphicon glyphicon-briefcase"></i></div>
              <div class="timeline-panel">
                <div class="timeline-heading">
                  <h4 class="timeline-title">COMPANY NAME</h4>
                </div>
                <div class="timeline-body">
                  <p>
                    Lorem ipsum dolor sit amet.Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis
                    voluptatibus maiores alias consequatur aut perferendis doloribus
                  </p>
                </div>
              </div>
            </li>
          </ul>
          <div class="clearfix"></div>
        </div>
      </div>
    </div>

    <!-- portfolio -->
    <div class="portfolio" id="port">
      <div class="service-head text-center">
        <h4>MY WORKS</h4>
        <h3>我的 <span>作品</span></h3>
        <span class="border"></span>
      </div>
      <div class="portfolio-grids">
        <div class="sap_tabs">
          <div id="horizontalTab" style="display: block; width: 100%; margin: 0px">
            <ul class="resp-tabs-list">
              <li
                v-for="t in tabs"
                :key="t.key"
                class="resp-tab-item"
                :class="{ 'resp-tab-active': activeTab === t.key }"
                role="tab"
                @click="activeTab = t.key"
              >
                <span>{{ t.label }}</span>
              </li>
            </ul>
            <div class="resp-tabs-container">
              <div class="resp-tab-content resp-content-active">
                <div
                  v-for="(w, i) in filteredWorks"
                  :key="w.img"
                  class="col-md-3 team-gd hover-bg"
                  :class="{ yes_marg: i >= 4 }"
                >
                  <div class="hover-text">
                    <h4>
                      <a
                        :href="w.href || 'javascript:;'"
                        class="portfolio-link b-link-diagonal b-animate-go"
                        :title="w.title"
                        >{{ w.title }}</a
                      >
                    </h4>
                    <br />
                    <small>{{ w.desc }}</small>
                  </div>
                  <img :src="w.img" :alt="w.title" loading="lazy" decoding="async" />
                </div>
                <div class="clearfix"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- blog -->
    <div class="blog" id="blogs">
      <div class="container">
        <div class="service-head text-center">
          <h4>BLOGS</h4>
          <h3>我的 <span>博客</span></h3>
          <span class="border one"></span>
        </div>
        <div class="news-grid w3l-agile">
          <div class="col-md-6 news-img">
            <a href="javascript:;" @click="modalOpen = true">
              <img loading="lazy" decoding="async" :src="asset('/images/b1.jpg')" alt="杭州思漫奇文化" class="img-responsive" />
            </a>
          </div>
          <div class="col-md-6 news-text">
            <h3><a href="javascript:;" @click="modalOpen = true">杭州思漫奇文化</a></h3>
            <ul class="news">
              <li><i class="glyphicon glyphicon-user"></i><a href="javascript:;">Admin</a></li>
              <li><i class="glyphicon glyphicon-comment"></i><a href="javascript:;">2 Comments</a></li>
              <li><i class="glyphicon glyphicon-heart"></i><a href="javascript:;">50 Likes</a></li>
              <li><i class="glyphicon glyphicon-tags"></i><a href="javascript:;">3 Tags</a></li>
            </ul>
            <p>
              Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis voluptatibus maiores alias
              consequatur aut perferendis doloribus asperiores repellat. Neque porro quisquam est, qui dolorem ipsum
              quia dolor sit amet.
            </p>
            <a href="javascript:;" class="read hvr-shutter-in-horizontal" @click="modalOpen = true">Read More</a>
          </div>
          <div class="clearfix"></div>
        </div>
        <div class="news-grid">
          <div class="col-md-6 news-text two">
            <h3><a href="javascript:;" @click="modalOpen = true">豆瓣音乐</a></h3>
            <ul class="news">
              <li><i class="glyphicon glyphicon-user"></i><a href="javascript:;">Admin</a></li>
              <li><i class="glyphicon glyphicon-comment"></i><a href="javascript:;">2 Comments</a></li>
              <li><i class="glyphicon glyphicon-heart"></i><a href="javascript:;">50 Likes</a></li>
              <li><i class="glyphicon glyphicon-tags"></i><a href="javascript:;">3 Tags</a></li>
            </ul>
            <p>
              Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis voluptatibus maiores alias
              consequatur aut perferendis doloribus asperiores repellat. Neque porro quisquam est, qui dolorem ipsum
              quia dolor sit amet.
            </p>
            <a href="javascript:;" class="read hvr-shutter-in-horizontal" @click="modalOpen = true">Read More</a>
          </div>
          <div class="col-md-6 news-img two">
            <a href="javascript:;" @click="modalOpen = true">
              <img loading="lazy" decoding="async" :src="asset('/images/b2.jpg')" alt="豆瓣音乐" class="img-responsive" />
            </a>
          </div>
          <div class="clearfix"></div>
        </div>
        <div class="news-grid">
          <div class="col-md-6 news-img">
            <a href="javascript:;" @click="modalOpen = true">
              <img loading="lazy" decoding="async" :src="asset('/images/b3.jpg')" alt="途牛移动端" class="img-responsive" />
            </a>
          </div>
          <div class="col-md-6 news-text">
            <h3><a href="javascript:;" @click="modalOpen = true">途牛移动端</a></h3>
            <ul class="news">
              <li><i class="glyphicon glyphicon-user"></i><a href="javascript:;">Admin</a></li>
              <li><i class="glyphicon glyphicon-comment"></i><a href="javascript:;">2 Comments</a></li>
              <li><i class="glyphicon glyphicon-heart"></i><a href="javascript:;">50 Likes</a></li>
              <li><i class="glyphicon glyphicon-tags"></i><a href="javascript:;">3 Tags</a></li>
            </ul>
            <p>
              Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis voluptatibus maiores alias
              consequatur aut perferendis doloribus asperiores repellat. Neque porro quisquam est, qui dolorem ipsum
              quia dolor sit amet.
            </p>
            <a href="javascript:;" class="read hvr-shutter-in-horizontal" @click="modalOpen = true">Read More</a>
          </div>
          <div class="clearfix"></div>
        </div>
      </div>
    </div>

    <!-- blog modal -->
    <template v-if="modalOpen">
      <div class="modal ab fade in" id="myModal1" tabindex="-1" role="dialog" :style="{ display: 'block' }">
        <div class="modal-dialog about" role="document">
          <div class="modal-content about">
            <div class="modal-header">
              <button type="button" class="close ab" aria-label="Close" @click="modalOpen = false">
                <span aria-hidden="true">&times;</span>
              </button>
            </div>
            <div class="modal-body about">
              <div class="about">
                <div class="about-inner">
                  <img loading="lazy" decoding="async" :src="asset('/images/b3.jpg')" alt="about" />
                  <h4 class="tittle">A Fews words about us</h4>
                  <p>
                    Lorem ipsum dolor sit amet Integer gravida,Lorem ipsum dolor sit amet Integer gravida velit,Ming
                    sits in the corner the whole day. She's into crochet. quis dolor tristiqumsan.Mirum est notare
                    quam littera gothica, quam nunc putamus parum claram, anteposuerit litterarum formas humanitatis
                    per seacula quarta decima et quinta decima. velit quis dolor tristiqumsan.
                  </p>
                  <p>
                    Lorem ipsum dolor sit amet. Integer gravida velit quis dolor tristiqumsan.anteposuerit litterarum
                    formas humanitatis per seacula amet Integer gravida velit.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-backdrop fade in" @click="modalOpen = false"></div>
    </template>

    <!-- contact / footer -->
    <div class="footer" id="contact">
      <div class="container">
        <div class="service-head one text-center">
          <h4>CONTACT ME</h4>
          <h3>GET <span>IN TOUCH WITH ME</span></h3>
          <span class="border two"></span>
        </div>
        <div class="mail_us">
          <div class="col-md-6 mail_left">
            <div class="contact-grid1-left">
              <div class="contact-grid1-left1">
                <span class="glyphicon glyphicon-envelope" aria-hidden="true"></span>
                <h4>Contact By Email</h4>
                <ul>
                  <li>Mail: <a href="mailto:zwb9792@163.com">zwb9792@163.com</a></li>
                </ul>
              </div>
            </div>
            <div class="contact-grid1-left">
              <div class="contact-grid1-left1">
                <span class="glyphicon glyphicon-earphone" aria-hidden="true"></span>
                <h4>Contact By Phone</h4>
                <ul>
                  <li>Phone: 135 5361 3860</li>
                </ul>
              </div>
            </div>
            <div class="contact-grid1-left">
              <div class="contact-grid1-left1">
                <span class="glyphicon glyphicon-home" aria-hidden="true"></span>
                <h4>Looking For Address</h4>
                <ul>
                  <li>Address: Guangzhou</li>
                </ul>
              </div>
            </div>
            <div class="clearfix"></div>
          </div>
          <div class="col-md-6 mail_right">
            <form @submit.prevent="submitForm">
              <input v-model="form.name" type="text" placeholder="Name" required />
              <input v-model="form.email" type="email" placeholder="Email" required />
              <input v-model="form.phone" type="text" placeholder="Mobile number" required />
              <textarea v-model="form.message" placeholder="Message..." required></textarea>
              <input type="submit" value="Send" />
              <p v-if="sent" class="portal-sent">已收到，我会尽快回复你！</p>
            </form>
          </div>
          <div class="clearfix"></div>
        </div>
        <div class="copy_right text-center">
          <p>&copy; 2017 Preface . All rights reserved | Design by <a href="javascript:;">Vincent.</a></p>
          <ul class="social-icons two">
            <li><a href="javascript:;"></a></li>
            <li><a href="javascript:;" class="fb"></a></li>
            <li><a href="javascript:;" class="in"></a></li>
            <li><a href="javascript:;" class="dott"></a></li>
          </ul>
        </div>
      </div>
    </div>

    <!-- back to top -->
    <a
      href="#home"
      id="toTop"
      :style="{ display: showTop ? 'block' : 'none' }"
      @click.prevent="scrollTo('#home')"
    >
      <span id="toTopHover"></span>
    </a>

    <!-- 粒子特效画布 -->
    <canvas
      ref="canvasRef"
      id="mycanvas"
      width="1200"
      height="500"
      style="position: absolute; top: 100px; left: calc(50% - 600px); pointer-events: none"
    ></canvas>
  </div>
</template>

<style>
/* 门户专属：轮播与小圆点（替代 owl.carousel 的行为） */
#owl-demo1 {
  display: block;
}
#owl-demo1 .item {
  display: none;
}
#owl-demo1 .item.active {
  display: block;
  animation: portalFade 0.6s ease;
}
@keyframes portalFade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
.portal-dots {
  text-align: center;
  margin-top: 1em;
}
.portal-dots span {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin: 0 5px;
  border-radius: 50%;
  background: #c1c1c1;
  cursor: pointer;
}
.portal-dots span.active {
  background: #00a78e;
}
.portal-sent {
  color: #00a78e;
  margin: 8px 0 0;
  font-size: 14px;
}
/* 博客区：图片列与文字列等高，消除图片底部空白 */
.news-grid {
  display: flex;
  flex-wrap: wrap;
}
.news-grid > .clearfix {
  display: none;
}
.news-img > a {
  display: block;
  height: 100%;
}
.news-img img {
  display: block;
  height: 100%;
  object-fit: cover;
}
@media screen and (max-width: 1270px) {
  #mycanvas {
    display: none;
  }
}
</style>
