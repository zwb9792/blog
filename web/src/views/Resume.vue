<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { asset } from '../asset.js';

const router = useRouter();

/* ---------- 样式注入（仅挂载期间生效，模式同 Portal.vue） ---------- */
const cssLinks = [
  asset('/resume/lib/bootstrap/css/bootstrap.css'),
  asset('/resume/css/jquery.fullPage.css'),
  asset('/resume/css/animate.css'),
  asset('/resume/css/index.css')
];

/* ---------- 顶部导航 / 右侧圆点导航 ---------- */
const menuItems = [
  { page: 2, label: '基本资料' },
  { page: 3, label: '专业技能' },
  { page: 4, label: '工作经历' },
  { page: 5, label: '项目经验' },
  { page: 6, label: '自我评价' }
];
const navTooltips = ['个人简历', '基本资料', '专业技能', '工作经历', '项目经验', '自我评价'];

/* ---------- 全屏滚动状态（替代 fullPage） ---------- */
const curScreen = ref(1);
const menuOpen = ref(false);
const slideIdx = ref(0);

const s1Shown = ref(false);
const s2Shown = ref(false);
const s2Zoom = ref(false);
const s3Shown = ref(false);
const s4Shown = ref(false);
const skyOn = ref(false);
const pureOn = ref(false);
const s6Expanded = ref(false);

let locked = false;
let lockTimer = 0;
let s1Timer = 0;
let s2Timer = 0;
let s6Timer = 0;

function lock() {
  locked = true;
  clearTimeout(lockTimer);
  lockTimer = setTimeout(() => {
    locked = false;
  }, 700);
}

/* 对照 resumeEnter.js 的 onLeave / afterLoad 移植 */
function goTo(n) {
  if (locked || n === curScreen.value || n < 1 || n > 6) return;
  const from = curScreen.value;
  const down = n > from;

  /* ---- onLeave(from, n, direction) ---- */
  if (n === 4) {
    skyOn.value = true;
    pureOn.value = false;
  }
  if (n === 6) skyOn.value = false;
  if (n !== 6) {
    pureOn.value = false;
    clearTimeout(s6Timer);
    s6Expanded.value = false;
  }

  if (from === 1) {
    s1Shown.value = false;
  } else if (from === 2) {
    if (down) {
      s2Zoom.value = true;
      clearTimeout(s2Timer);
      s2Timer = setTimeout(() => {
        s2Zoom.value = false;
        s2Shown.value = false;
      }, 500);
    } else {
      s2Shown.value = false;
    }
  } else if (from === 3) {
    s3Shown.value = false;
  } else if (from === 4) {
    s4Shown.value = false;
  }

  lock();
  curScreen.value = n;

  /* ---- afterLoad(n) ---- */
  if (n === 1) {
    s1Shown.value = true;
  } else if (n === 2) {
    s2Shown.value = true;
  } else if (n === 3) {
    s3Shown.value = true;
  } else if (n === 4) {
    s4Shown.value = true;
  } else if (n === 6) {
    pureOn.value = true;
    clearTimeout(s6Timer);
    s6Timer = setTimeout(() => {
      s6Expanded.value = true;
    }, 500);
  }
}

function goSlide(i) {
  if (locked || i === slideIdx.value || i < 0 || i > 1) return;
  slideIdx.value = i;
  lock();
}

/* ---------- 滚轮 / 触摸 / 键盘 ---------- */
function onWheel(e) {
  e.preventDefault();
  if (locked || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  if (e.deltaY > 0) goTo(curScreen.value + 1);
  else goTo(curScreen.value - 1);
}

let touchStartY = null;
function onTouchStart(e) {
  touchStartY = e.touches[0].clientY;
}
function onTouchEnd(e) {
  if (touchStartY === null || locked) {
    touchStartY = null;
    return;
  }
  const dy = touchStartY - e.changedTouches[0].clientY;
  touchStartY = null;
  if (Math.abs(dy) < 50) return;
  goTo(curScreen.value + (dy > 0 ? 1 : -1));
}

function onKey(e) {
  if (locked) return;
  const k = e.key;
  if (k === 'ArrowDown' || k === 'PageDown' || k === ' ') {
    e.preventDefault();
    goTo(curScreen.value + 1);
  } else if (k === 'ArrowUp' || k === 'PageUp') {
    e.preventDefault();
    goTo(curScreen.value - 1);
  } else if (k === 'Home') {
    e.preventDefault();
    goTo(1);
  } else if (k === 'End') {
    e.preventDefault();
    goTo(6);
  } else if (curScreen.value === 5 && k === 'ArrowLeft') {
    e.preventDefault();
    goSlide(0);
  } else if (curScreen.value === 5 && k === 'ArrowRight') {
    e.preventDefault();
    goSlide(1);
  }
}

/* ---------- rotator 菜单（替代 handler.js 的 jQuery 动画） ---------- */
const rotItems = [
  {
    menu: 'Flappy Bird',
    img: asset('/resume/images/1.jpg'),
    heading: 'Flappy Bird',
    desc: '通过面向对象封装方法，利用canvas绘制。<br>手机可以玩。<br><a href="http://chenjichuan.cn/bird.html" target="_blank" rel="noopener noreferrer" class="more">play</a>'
  },
  {
    menu: 'cart',
    img: asset('/resume/images/2.jpg'),
    heading: 'Add to cart',
    desc: '电商的添加到购物车模型，符合大部分电商场景'
  },
  {
    menu: 'Fall',
    img: asset('/resume/images/3.jpg'),
    heading: 'Fall',
    desc: '瀑布流布局，同时具备响应式，延迟加载等提高用户体验场景。'
  },
  {
    menu: 'view',
    img: asset('/resume/images/4.jpg'),
    heading: 'view',
    desc: '有趣儿的小东西，添加大图后可以实现全景浏览'
  },
  {
    menu: 'Full page',
    img: asset('/resume/images/5.jpg'),
    heading: 'Full page',
    desc: '主流的商家活动推广页面应用场景，全屏浏览同时，分页分屏展示。'
  }
];

const rotIdx = ref(0);
const rotHeading = ref(rotItems[0].heading);
const rotDesc = ref(rotItems[0].desc);
const rotOut = ref(false);
let rotBusy = false;
let rotTimer = 0;
let layerSeq = 1;
const bgLayers = ref([{ key: 1, src: rotItems[0].img, opacity: 1 }]);

function addLayer(src) {
  const layer = { key: ++layerSeq, src, opacity: 0 };
  bgLayers.value.push(layer);
  return layer;
}

function onLayerLoad(layer) {
  layer.opacity = 1;
  setTimeout(() => {
    bgLayers.value = bgLayers.value.filter((l) => l.key >= layer.key);
  }, 900);
}

function selectRot(i) {
  if (i === rotIdx.value || rotBusy || i < 0 || i >= rotItems.length) return;
  rotBusy = true;
  rotOut.value = true;
  addLayer(rotItems[i].img);
  clearTimeout(rotTimer);
  rotTimer = setTimeout(() => {
    rotIdx.value = i;
    rotHeading.value = rotItems[i].heading;
    rotDesc.value = rotItems[i].desc;
    rotOut.value = false;
    rotBusy = false;
  }, 500);
}

onMounted(() => {
  cssLinks.forEach((href) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.dataset.resume = '1';
    document.head.appendChild(link);
  });
  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  window.addEventListener('keydown', onKey);
  s1Timer = setTimeout(() => {
    if (curScreen.value === 1) s1Shown.value = true;
  }, 500);
});

onUnmounted(() => {
  document.querySelectorAll('link[data-resume]').forEach((l) => l.remove());
  window.removeEventListener('wheel', onWheel);
  window.removeEventListener('touchstart', onTouchStart);
  window.removeEventListener('touchend', onTouchEnd);
  window.removeEventListener('keydown', onKey);
  clearTimeout(lockTimer);
  clearTimeout(s1Timer);
  clearTimeout(s2Timer);
  clearTimeout(s6Timer);
  clearTimeout(rotTimer);
});
</script>

<template>
  <div class="resume-page">
    <!--导航栏-->
    <nav class="navbar navbar-default resume">
      <div class="container">
        <div class="navbar-header">
          <button
            type="button"
            class="navbar-toggle"
            :class="{ collapsed: !menuOpen }"
            :aria-expanded="menuOpen ? 'true' : 'false'"
            aria-label="切换导航"
            @click="menuOpen = !menuOpen"
          >
            <span class="sr-only"></span>
            <span class="icon-bar"></span>
            <span class="icon-bar"></span>
            <span class="icon-bar"></span>
          </button>
          <a class="navbar-brand EngName" href="#page1" @click.prevent="goTo(1)">Vincent</a>
        </div>
        <div class="collapse navbar-collapse" :class="{ in: menuOpen }" id="bs-example-navbar-collapse-1">
          <ul class="nav navbar-nav navbar-right" id="menu">
            <li
              v-for="m in menuItems"
              :key="m.page"
              :class="{ active: curScreen === m.page }"
              @click="menuOpen = false"
            >
              <a :href="'#page' + m.page" @click.prevent="goTo(m.page)">{{ m.label }}</a>
            </li>
            <li @click="menuOpen = false">
              <a href="/" @click.prevent="router.push('/')">返回博客</a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
    <div class="guns sky" :style="{ display: skyOn ? 'block' : 'none' }">
      <div class="clouds_one"></div>
      <div class="clouds_two"></div>
      <div class="clouds_three"></div>
    </div>
    <div class="pure" :style="{ display: pureOn ? 'block' : 'none' }"></div>

    <div id="resume">
      <div class="resume-track" :style="{ transform: 'translateY(-' + (curScreen - 1) * 100 + 'vh)' }">
        <!--第1屏-->
        <div class="section fp-section fp-table item-1">
          <div class="fp-tableCell">
            <div class="row word">
              <span class="resume-hide" :class="{ 'resume-shown': s1Shown }">前端工程师</span>
              <span class="hidden-xs resume-hide" :class="{ 'resume-shown': s1Shown }">个人简历</span>
              <span class="col-xs-12 hidden-sm hidden-md hidden-lg resume-hide" :class="{ 'resume-shown': s1Shown }"
                >简历</span
              >

              <p class="motto resume-hide hinge-sty" :class="{ 'resume-shown': s1Shown }" style="position: relative">
                爱技术，爱生活
              </p>
              <a href="#" class="next-page" @click.prevent="goTo(2)">
                <span class="glyphicon glyphicon-chevron-down"></span>
              </a>
            </div>

            <div class="corner1 corner" :style="{ display: s1Shown ? '' : 'none' }">
              <img loading="lazy" decoding="async" :src="asset('/resume/images/page_home/1.png')" alt="" />
            </div>
            <div class="corner2 corner" :style="{ display: s1Shown ? '' : 'none' }">
              <img loading="lazy" decoding="async" :src="asset('/resume/images/page_home/2.png')" alt="" />
            </div>
            <div class="corner3 corner" :style="{ display: s1Shown ? '' : 'none' }">
              <img loading="lazy" decoding="async" :src="asset('/resume/images/page_home/3.png')" alt="" />
            </div>
            <div class="corner4 corner" :style="{ display: s1Shown ? '' : 'none' }">
              <img loading="lazy" decoding="async" :src="asset('/resume/images/page_home/4.png')" alt="" />
            </div>
          </div>
        </div>

        <!--第2屏-->
        <div class="section fp-section fp-table item-2">
          <div class="fp-tableCell">
            <div class="container" :style="{ display: s2Shown ? 'block' : 'none' }">
              <h class="hidden-xs hidden-sm page2-title">基本资料</h>
              <div class="row">
                <div class="icon-infomation col-xs-6 col-sm-6 col-md-3" :class="{ zoomOutUp: s2Zoom }">
                  <img loading="lazy" decoding="async" :src="asset('/resume/images/page-2/glass.png')" alt="" />
                  <h4>基本信息</h4>
                  <p>
                    姓名: 张文斌 男
                    <br />
                    年龄: 26岁 籍贯：广东
                  </p>
                </div>
                <div class="icon-infomation col-xs-6 col-sm-6 col-md-3" :class="{ zoomOutUp: s2Zoom }">
                  <img loading="lazy" decoding="async" :src="asset('/resume/images/page-2/hat.png')" alt="" />
                  <h4>毕业院校</h4>
                  <p>广东省韶关南方高级技术学院</p>
                </div>
                <div class="icon-infomation col-xs-6 col-sm-6 col-md-3" :class="{ zoomOutUp: s2Zoom }">
                  <img loading="lazy" decoding="async" :src="asset('/resume/images/page-2/book.png')" alt="" />
                  <h4>学历和专业</h4>
                  <p>
                    电气自动化 大专
                    <br />
                    专业技能 编程
                  </p>
                </div>
                <div class="icon-infomation col-xs-6 col-sm-6 col-md-3" :class="{ zoomOutUp: s2Zoom }">
                  <img loading="lazy" decoding="async" :src="asset('/resume/images/page-2/tel.png')" alt="" />
                  <h4>联系方式</h4>
                  <p>
                    邮箱 www.471559037@163.com
                    <br />
                    电话13553613860
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!--第3屏-->
        <div class="section fp-section fp-table item-3" style="background-color: #e4e4e4">
          <div class="fp-tableCell">
            <div class="container" :style="{ display: s3Shown ? 'block' : 'none' }">
              <div class="img-3 hidden-xs">
                <img loading="lazy" decoding="async" :src="asset('/resume/images/page-3/5(2).png')" alt="" />
              </div>
              <div class="bg-img hidden-xs hidden-sm">
                <img loading="lazy" decoding="async" :src="asset('/resume/images/page-3/1(4).png')" alt="" />
              </div>
              <div class="sm-img fly hidden-xs hidden-sm">
                <img loading="lazy" decoding="async" :src="asset('/resume/images/page-3/2(3).png')" alt="" />
              </div>

              <div class="skill-introduce">
                <div class="media">
                  <div class="media-left media-top">
                    <a href="#">
                      <img loading="lazy" decoding="async" class="media-object" :src="asset('/resume/images/page-3/tv8.png')" alt="" />
                    </a>
                  </div>
                  <div class="media-body">
                    <h4 class="media-heading">PC端</h4>
                    <p>
                      熟练使用 Html5 Css3 JavaScript，能够合理完成web端或者移动端页面的编写和维护，<br />
                      思路清晰，结构完整，易于维护和持久化开发，能处理主流浏览器兼容问题。 熟练使用原生js,
                      了解js面向对象原理，闭包以及原型结构，能够合理利用面向对象以及模块化开发,并且能适当完成框架封装。熟练使用
                      jQuery，并能完成相关项目。
                      <br />熟悉animation fullpage jquery-ui template lazyload jQeasing
                      masonry等实用插件的应用,轮播图，tab栏，瀑布流，延迟加载，全屏滚动等等常用功能的实现
                      <br />掌握 Ajax交互原理，根据后台接口能够合理完成前后台交互，数据的增删改查
                    </p>
                  </div>
                </div>
                <div class="media">
                  <div class="media-left media-top">
                    <a href="#">
                      <img loading="lazy" decoding="async" class="media-object" :src="asset('/resume/images/page-3/apple6.png')" alt="" />
                    </a>
                  </div>
                  <div class="media-body">
                    <h4 class="media-heading">手机端</h4>
                    <p>
                      熟练使用zepto.js，Frozen ui，Amaze
                      ui等移动框架进行移动页面的开发<br />掌握
                      移动端编程，会基于流式布局以及 响应式布局 开发基于移动端的页面。<br />熟练使用Bootstrap
                      框架以及轻量级框架 zepto 的使用。
                    </p>
                  </div>
                </div>
                <div class="media">
                  <div class="media-left media-top">
                    <a href="#">
                      <img loading="lazy" decoding="async" class="media-object" :src="asset('/resume/images/page-3/baterry10.png')" alt="" />
                    </a>
                  </div>
                  <div class="media-body">
                    <h4 class="media-heading">其他</h4>
                    <p>
                      掌握 angularJS 框架原理，可以完成无需刷新的单页面应用<br />了解Node.js
                      的工作原理会使用npm、bower环境
                    </p>
                  </div>
                </div>
              </div>

              <div class="skills hidden-xs">
                <span class="subject-9">ajax</span>
                <span class="subject-2">Bootstrap</span>
                <span class="subject-3">CANVAS</span>
                <span class="subject-4">jQuery</span>
                <span class="subject-10">JavaScript</span>
                <span class="subject-5">移动端</span>
                <span class="subject-6">CSS3</span>
                <span class="subject-7">响应式</span>
                <span class="subject-8">Nodejs</span>
                <span class="subject-1">HTML5</span>
              </div>
            </div>
          </div>
        </div>

        <!--第4屏-->
        <div class="section fp-section fp-table item-4" id="item-4" style="background-color: rgba(255, 255, 255, 0)">
          <div class="fp-tableCell">
            <div class="container" :style="{ display: s4Shown ? 'block' : 'none' }">
              <span class="title hidden-xs hidden-sm" style="display: inline-block">个人经历</span>
              <span class="sign col-xs-12 hidden-xs hidden-sm" style="font-size: 20px">热爱技术,专注用户体验</span>
              <div class="row">
                <div class="col-xs-6 col-md-3">
                  <div class="thumbnail">
                    <img loading="lazy" decoding="async" :src="asset('/resume/images/page-4/school.jpg')" class="img-circle team-img" alt="" />
                    <div class="caption">
                      <h3>东莞浩智网络科技有限公司</h3>
                      <p>信息科学与技术</p>
                      <p>主要学习编程语言，底层驱动开发</p>
                    </div>
                  </div>
                </div>
                <div class="col-xs-6 col-md-3">
                  <div class="thumbnail">
                    <img loading="lazy" decoding="async" :src="asset('/resume/images/page-4/lingyang.jpg')" class="img-circle team-img" alt="" />
                    <div class="caption">
                      <h3>凌阳爱普</h3>
                      <p>嵌入式开发</p>
                      <p>Linux 编程语言，C数据结构和算法，网络开发</p>
                    </div>
                  </div>
                </div>
                <div class="col-xs-6 col-md-3">
                  <div class="thumbnail">
                    <img loading="lazy" decoding="async" :src="asset('/resume/images/page-4/anjie.jpg')" class="img-circle team-img" alt="" />
                    <div class="caption">
                      <h3>北京安杰信息科技</h3>
                      <p>前端工程师</p>
                      <p>互联网电商行业的网站开发，移动端开发，以及接部分外包项目</p>
                    </div>
                  </div>
                </div>
                <div class="col-xs-6 col-md-3">
                  <div class="thumbnail">
                    <img loading="lazy" decoding="async" :src="asset('/resume/images/page-4/dayang.jpg')" class="img-circle team-img" alt="" />
                    <div class="caption">
                      <h3>北京中科大洋信息</h3>
                      <p>web前端工程师</p>
                      <p>媒资系统和新媒体系统以及全媒体平台web页面的开发</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!--第5屏（横向2张slide）-->
        <div class="section fp-section item-5">
          <div class="fp-slides">
            <div class="fp-slidesContainer" :style="{ transform: 'translateX(' + (slideIdx === 0 ? 0 : -50) + '%)' }">
              <!--第一张slide：作品网格-->
              <div class="slide fp-slide fp-table hidden-xs">
                <div class="fp-tableCell">
                  <div class="container" id="container-img">
                    <div class="row">
                      <div class="portfolio-items">
                        <div class="col-sm-6 col-md-3 col-lg-3 web">
                          <div class="portfolio-item">
                            <div class="hover-bg">
                              <div class="hover-text">
                                <h4>
                                  <a href="cart.html" target="_blank" title="商城类页面">商城类页面</a>
                                </h4>
                                <small>购物车结算jq，订单的选择或删除、金额的计算。</small>
                                <i class="fa fa-search"></i>
                              </div>
                              <img loading="lazy" decoding="async" :src="asset('/resume/img/01.jpg')" class="img-responsive" alt="商城类页面" />
                            </div>
                          </div>
                        </div>

                        <div class="col-sm-6 col-md-3 col-lg-3">
                          <div class="portfolio-item">
                            <div class="hover-bg">
                              <div class="hover-text">
                                <h4>
                                  <a
                                    href="http://www.cbecm.com/Analysis/Gametest/pc_test"
                                    target="_blank"
                                    title="测试类页面"
                                    >测试类页面</a
                                  >
                                </h4>
                                <small>AJAX获取后台数据，用数组读取选项与题目。记录测试者的选项返给后台。</small>
                              </div>
                              <img loading="lazy" decoding="async" :src="asset('/resume/img/02.jpg')" class="img-responsive" alt="测试类页面" />
                            </div>
                          </div>
                        </div>

                        <div class="col-sm-6 col-md-3 col-lg-3">
                          <div class="portfolio-item">
                            <div class="hover-bg">
                              <div class="hover-text">
                                <h4>
                                  <a href="http://www.cbecm.com/Live/Index/index" target="_blank" title="直播类页面"
                                    >直播类页面</a
                                  >
                                </h4>
                                <small>直播页面响应式，css3 jq运用较多</small>
                              </div>
                              <img loading="lazy" decoding="async" :src="asset('/resume/img/03.jpg')" class="img-responsive" alt="直播类页面" />
                            </div>
                          </div>
                        </div>

                        <div class="col-sm-6 col-md-3 col-lg-3">
                          <div class="portfolio-item">
                            <div class="hover-bg">
                              <div class="hover-text">
                                <h4>
                                  <a
                                    href="http://www.cbecm.com/Anchor/Anchor/anchor"
                                    target="_blank"
                                    title="列表类页面"
                                    >列表类页面</a
                                  >
                                </h4>
                                <small>无缝轮播手写，花瓣动画。</small>
                              </div>
                              <img loading="lazy" decoding="async" :src="asset('/resume/img/04.jpg')" class="img-responsive" alt="列表类页面" />
                            </div>
                          </div>
                        </div>
                        <div class="col-sm-6 col-md-3 col-lg-3">
                          <div class="portfolio-item">
                            <div class="hover-bg">
                              <div class="hover-text">
                                <h4>
                                  <a
                                    href="http://www.cbecm.com/Anchor/Anchor/anchor_detai?id=RjA4QzAyMzUtNERCNC04MjM1LUY2NTQtQUM2NTdGMkQ4OTcx"
                                    target="_blank"
                                    title="详情类页面"
                                    >详情类页面</a
                                  >
                                </h4>
                                <small>视频播放，富文本编辑器手写。</small>
                              </div>
                              <img loading="lazy" decoding="async" :src="asset('/resume/img/05.jpg')" class="img-responsive" alt="详情类页面" />
                            </div>
                          </div>
                        </div>
                        <div class="col-sm-6 col-md-3 col-lg-3">
                          <div class="portfolio-item">
                            <div class="hover-bg">
                              <div class="hover-text">
                                <h4>
                                  <a href="../myProject" target="_blank" title="官网类首页">官网类首页</a>
                                </h4>
                                <small>多数据响应式网页，能兼容不同大小电脑分辨率</small>
                              </div>
                              <img loading="lazy" decoding="async" :src="asset('/resume/img/06.jpg')" class="img-responsive" alt="官网类首页" />
                            </div>
                          </div>
                        </div>
                        <div class="col-sm-6 col-md-3 col-lg-3">
                          <div class="portfolio-item">
                            <div class="hover-bg">
                              <div class="hover-text">
                                <h4>
                                  <a href="../mobile" target="_blank" title="移动端页面">移动端页面</a>
                                </h4>
                                <small>列表页，兼容安卓、ios、平板</small>
                              </div>
                              <img loading="lazy" decoding="async" :src="asset('/resume/img/07.jpg')" class="img-responsive" alt="移动端页面" />
                            </div>
                          </div>
                        </div>
                        <div class="col-sm-6 col-md-3 col-lg-3">
                          <div class="portfolio-item">
                            <div class="hover-bg">
                              <div class="hover-text">
                                <h4>
                                  <a href="../" target="_blank" title="我的技术博客">我的技术博客</a>
                                </h4>
                                <small>自己平时的知识点积累~</small>
                              </div>
                              <img loading="lazy" decoding="async" :src="asset('/resume/img/08.jpg')" class="img-responsive" alt="我的技术博客" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <!--第二张slide：rotator 菜单-->
              <div class="slide fp-slide fp-table">
                <div class="fp-tableCell">
                  <div class="rotator">
                    <div id="rot1">
                      <img
                        v-for="l in bgLayers"
                        :key="l.key"
                        :src="l.src"
                        class="bg"
                        alt=""
                        :style="{ opacity: l.opacity }"
                        @load="onLayerLoad(l)"
                      />
                      <div class="heading" :class="{ out: rotOut }">
                        <h1>{{ rotHeading }}</h1>
                      </div>
                      <div class="description" :class="{ out: rotOut }">
                        <p v-html="rotDesc"></p>
                      </div>
                    </div>
                    <ul id="rotmenu">
                      <li
                        v-for="(it, i) in rotItems"
                        :key="it.menu"
                        :class="{ active: i === rotIdx }"
                        @click="selectRot(i)"
                      >
                        <a href="#" @click.prevent>{{ it.menu }}</a>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <a
            class="fp-controlArrow fp-prev"
            href="#"
            v-show="slideIdx > 0"
            aria-label="上一张"
            @click.prevent="goSlide(0)"
          ></a>
          <a
            class="fp-controlArrow fp-next"
            href="#"
            v-show="slideIdx < 1"
            aria-label="下一张"
            @click.prevent="goSlide(1)"
          ></a>
        </div>

        <!--第6屏-->
        <div class="section fp-section fp-table item-6">
          <div class="fp-tableCell">
            <h1>Focus Me</h1>
            <div class="word">
              <p>有责任，工作踏实，性格开朗乐观，积极上进。</p>
            </div>
            <div class="word">
              <p>易和人相处，拥有良好的亲和力。<br /></p>
            </div>
            <div class="word">
              <p>
                喜欢js，非常热爱编程，喜欢钻研新的技术，<br />具有很强的自学能力和良好的学习方法，喜欢研究各种新的框架。
              </p>
            </div>
            <div class="top" :style="{ height: s6Expanded ? '30%' : '50%' }"></div>
            <div class="foot" :style="{ height: s6Expanded ? '30%' : '50%' }"></div>
          </div>
        </div>
      </div>
    </div>

    <!--右侧圆点导航（复用 jquery.fullPage.css 的 #fp-nav 样式）-->
    <div id="fp-nav" class="right hidden-xs">
      <ul>
        <li v-for="(t, i) in navTooltips" :key="t" :title="t" @click="goTo(i + 1)">
          <a href="#" :class="{ active: curScreen === i + 1 }" @click.prevent="goTo(i + 1)"></a>
        </li>
      </ul>
    </div>
  </div>
</template>

<style>
/* ===== 全屏滚动实现（替代 fullPage 的运行时布局，不覆盖 index.css 已有设计） ===== */
#resume {
  position: relative;
  height: 100vh;
  overflow: hidden;
  touch-action: none;
}
#resume .resume-track {
  position: relative;
  transition: transform 0.7s cubic-bezier(0.42, 0, 0.58, 1);
}
#resume .section {
  height: 100vh;
}
#resume .fp-tableCell {
  height: 100vh;
}

/* 第5屏：横向 2 张 slide（结构等价于 fullPage 运行时生成的 fp-slides 体系） */
#resume .fp-slidesContainer {
  width: 200%;
  transition: transform 0.7s cubic-bezier(0.42, 0, 0.58, 1);
}
#resume .fp-slidesContainer > .fp-slide {
  width: 50%;
}
#resume .fp-controlArrow.fp-prev {
  border-color: transparent #16ba9d transparent transparent;
}
#resume .fp-controlArrow.fp-next {
  border-color: transparent transparent transparent #16ba9d;
}

/* 第6屏：top/foot 高度切换（CSS transition 替代 jQuery animate） */
#resume .item-6 .top,
#resume .item-6 .foot {
  transition: height 0.4s ease;
}

/* 第1屏：.corner / .resume-hide 的显示与隐藏（对照 resumeEnter.js） */
#resume .resume-hide {
  display: none;
}
#resume .section.item-1 .resume-hide.resume-shown {
  display: inline;
}
#resume .section.item-1 p.resume-hide.resume-shown {
  display: block;
}

/* rotator 菜单（Vue 状态替代 handler.js 的 jQuery 动画） */
#resume img.bg {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: opacity 0.6s ease;
}
#resume .rotator .heading {
  left: 0;
  transition: left 0.4s ease-in-out;
}
#resume .rotator .heading.out {
  left: -420px;
  transition: left 0.5s ease-out;
}
#resume .rotator .description {
  bottom: 0;
  transition: bottom 0.4s ease-in-out;
}
#resume .rotator .description.out {
  bottom: -270px;
  transition: bottom 0.5s ease-out;
}
#resume .rotator ul li a {
  transition: margin 0.3s ease, opacity 0.3s ease;
}
#resume .rotator ul li.active a {
  margin-right: 0;
  opacity: 1;
}
/* 项目卡片悬浮优化：
   1) .hover-bg 固定 260px 高但图片只有 ~150px，悬浮遮罩铺满盒子导致图片下方
      多出一段深色区域（看起来像阴影溢出）→ 图片改为填满盒子，遮罩与图片重合；
   2) 保留图片内部放大，并给卡片加真正的悬浮投影（box-shadow 只绘制不占布局） */
#resume .portfolio-item .hover-bg img {
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease-out;
}
#resume .portfolio-item:hover {
  transform: none;
}
#resume .portfolio-item .hover-bg:hover img {
  transform: scale(1.2);
}
#resume .portfolio-item .hover-bg {
  transition: box-shadow 0.5s ease-out;
}
#resume .portfolio-item:hover .hover-bg {
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.55);
}
/* img 带 transform 后会进入定位绘制层并压过 .hover-text（DOM 中 img 在后），
   遮罩必须显式提层才能浮在放大图片之上 */
#resume .portfolio-item .hover-text {
  z-index: 1;
}
</style>
