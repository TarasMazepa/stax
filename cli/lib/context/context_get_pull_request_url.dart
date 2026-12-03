import 'package:stax/context/context.dart';
import 'package:stax/context/context_git_get_default_remote.dart';

extension ContextGetPullRequestUrl on Context {
  Future<String?> getPullRequestUrl(
    String baseBranch,
    String currentBranch,
  ) async {
    final remote = await getPreferredRemote();
    if (remote == null) return null;
    final remoteUrl = (await git.remoteGetUrl.arg(remote).run()).stdout
        .toString()
        .trim()
        .replaceFirstMapped(RegExp(r'git@(.*):'), (m) => 'https://${m[1]}/');
    if (remoteUrl.isEmpty) return null;

    final repoUrl = remoteUrl.endsWith('.git')
        ? remoteUrl.substring(0, remoteUrl.length - 4)
        : remoteUrl;
    return '$repoUrl/compare/$baseBranch...$currentBranch?expand=1';
  }
}
