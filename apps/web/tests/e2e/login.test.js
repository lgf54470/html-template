/**
 * E2E：登录流程。
 *
 * 场景 1：错误密码 → 显示错误提示，仍在登录页；
 * 场景 2：正确密码（admin123）→ 进入工作台，出现侧边栏与仪表盘。
 */
export const name = '登录流程';

export async function run({ client, baseUrl }) {
  await client.navigate(`${baseUrl}/`);

  // 登录页应出现
  await client.waitFor(() =>
    client.evaluate(`!!document.querySelector('.login-page')`),
  );
  console.log('  [login] step1: 登录页就绪');

  // 场景 1：错误密码
  await client.evaluate(`(() => {
    const input = document.querySelector('.login__password');
    input.value = 'wrong-password';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  await client.evaluate(`(() => {
    const btn = document.querySelector('.login__submit');
    btn.click();
  })()`);
  await client.waitFor(() =>
    client.evaluate(`(() => {
      const err = document.querySelector('.login__error');
      return err && !err.hidden;
    })()`),
  );
  console.log('  [login] step2: 错误密码提示出现');

  // 场景 2：正确密码 admin123
  await client.evaluate(`(() => {
    const input = document.querySelector('.login__password');
    input.value = 'admin123';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('.login__submit').click();
  })()`);

  // 进入工作台：出现应用外壳
  await client.waitFor(() =>
    client.evaluate(`!!document.querySelector('.app-shell')`),
    15_000,
  );
  console.log('  [login] step3: 应用外壳出现');

  // 仪表盘统计卡片渲染
  await client.waitFor(() =>
    client.evaluate(`document.querySelectorAll('.stat-card').length > 0`),
    10_000,
  );
  console.log('  [login] step4: 统计卡片出现');

  // 侧边栏包含四个模块入口
  const sidebarLabels = await client.evaluate(`(() =>
    [...document.querySelectorAll('.sidebar__item--parent .sidebar__label')].map((el) => el.textContent)
  )()`);
  if (!sidebarLabels || sidebarLabels.length < 4) {
    throw new Error(`侧边栏模块数量异常: ${JSON.stringify(sidebarLabels)}`);
  }
}
