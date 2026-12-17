---
title: "FLP 논문 Deep Dive"
description: "FLP Impossibility의 시스템 모델과 bivalence를 이용한 불가능성 증명을 Lemma 1부터 Lemma 3, 무한 실행의 구성까지 자세히 살펴봅니다."
pubDate: 2026-12-18
tags: ["distributed-systems", "consensus", "flp", "dijkstra-prize", "distributed-computing"]
illustration: nodes
---

분산 컴퓨팅을 공부하면서 다익스트라상을 수상한 논문들을 하나씩 자세히 살펴보는 시리즈를 생각하고 있습니다. 첫번째로 살펴볼 논문은 분산 이론에서 가장 중요하다고 생각하는 논문 중 하나이자, 오늘날 우리가 공부하는 거의 모든 Consensus 프로토콜의 이론적 토대가 되는 FLP 논문입니다.

[Impossibility of Distributed Consensus with One Faulty Process](https://doi.org/10.1145/3149.214121)는 Michael J. Fischer, Nancy A. Lynch, Michael S. Paterson이 1983년 발표하고 1985년 JACM에 게재한 논문입니다. 다익스트라상의 전신인 PODC Influential Paper Award의 초창기 수상작으로 2001년에 수상했습니다. 최초 수상작은 2000년 Lamport의 Time, Clocks, and the Ordering of Events in a Distributed System입니다.

FLP를 공부할 때 대부분은 완전한 비동기 시스템에서 단 하나의 노드라도 Crash할 수 있다면 Consensus를 보장할 수 없다는 정도로 알고 넘어가는 경우가 많습니다. 저도 처음에는 FLP의 결과 자체에 관심을 가졌었는데, 실제로 논문의 증명과정을 살펴보면 왜 분산 시스템에서 합의가 어려운지에 대해 상당히 많은 생각을 하게 됩니다.

예를들어 5개의 노드가 있고 그 중 하나의 노드만 Crash할 수 있다고 생각해 봅시다. 나머지 4개의 노드는 정상적으로 동작하고 있으며, 네트워크에서도 메시지가 유실되는 일은 없습니다. 이정도면 4개의 노드가 서로 통신하여 어떠한 값에 대해 합의하는 것이 가능할 것이라 생각할 수 있습니다. 그런데 정상적으로 동작하는 4개의 노드가 메시지를 계속 주고받는데도 불구하고 어떠한 값도 결정할 수 없는 실행을 구성할 수 있다면 어떨까요?

FLP에서는 이 문제를 개별 프로세스가 어떤 알고리즘에 의해 동작하는지에 대해 거의 가정하지 않고 증명합니다. 특정 알고리즘에서 문제가 발생하는 예시를 찾는 것이 아니라, 합의를 수행할 수 있다고 가정한 임의의 알고리즘에 대해 결정이 발생하지 않는 실행을 구성하는 것입니다.

이 글에서는 [논문 원문](https://systems.cs.columbia.edu/ds2-class/papers/fisher-flp.pdf)의 표기법을 가능한 한 그대로 사용해 각 Lemma의 증명과정을 자세히 살펴보려고 합니다.

## FLP에서 가정하는 시스템

먼저 어떠한 시스템을 가정하고 있는지에 대해 살펴보아야 합니다. FLP에서는 $N\geq 2$개의 프로세스로 구성된 Message Passing System을 가정합니다. 각 프로세스는 결정론적으로 동작하며 두 개의 값 0과 1 중 하나를 결정하고자 합니다.

이때 시스템은 완전히 비동기적으로 동작합니다. 메시지가 전달되기까지 걸리는 시간에 대해 어떠한 상한도 가정하지 않고, 각 프로세스의 실행 속도에도 상대적인 상한을 가정하지 않습니다. 다만 메시지 시스템 자체는 신뢰할 수 있습니다. 정상적으로 동작하는 프로세스에 전달된 메시지는 결국 수신됩니다.

어떤 프로세스 $p$에게 메시지를 보냈는데 오랜시간 응답이 없다고 생각해 봅시다. $p$가 Crash한 것일 수도 있고, 메시지가 $p$에게 도착하는 과정에서 지연되고 있을 수도 있으며, 이미 메시지를 받았지만 $p$의 실행이 지연되고 있을 수도 있습니다. 완전한 비동기 모델에서는 현재 시점까지 관측한 정보만으로 이들을 구분할 수 없습니다. 1초를 기다리든 1시간을 기다리든 그동안 응답이 없었다는 사실은 같습니다.

여기서 Crash는 프로세스가 더 이상 Step을 수행하지 않는 것을 의미합니다. 잘못된 메시지를 보내거나 다른 프로세스를 속이는 Byzantine Fault까지 고려하는 것도 아닙니다.

### Configuration

각 프로세스 $p$의 내부 상태에는 자신의 초기값 $x_p\in\{0,1\}$과 결정값을 저장하는 레지스터 $y_p\in\{b,0,1\}$, 그리고 프로그램의 실행 상태와 내부 저장공간 등이 포함됩니다. $b$는 아직 결정하지 않았음을 나타냅니다. 처음에는 모든 프로세스에 대해 $y_p=b$이고, 한번 0이나 1을 결정한 이후에는 그 값을 변경할 수 없습니다.

프로세스 각각의 상태를 $s_p$라고 하고 현재 메시지 버퍼를 $M_C$라고 하면 시스템 전체의 상태인 Configuration을 다음과 같이 나타낼 수 있습니다.

$$
C=(s_1,s_2,\ldots,s_N,M_C)
$$

여기서 메시지 버퍼에는 프로세스들이 전송했으나 아직 수신되지 않은 메시지들이 존재합니다. 이 버퍼는 실제 시스템에 하나의 중앙 메시지 큐가 존재한다는 가정이 아니라 네트워크 상의 전달되지 않은 메시지들을 표현하기 위한 추상적인 자료구조입니다.

Initial Configuration에서는 메시지 버퍼가 비어있으며, 각 프로세스의 초기값을 제외한 내부 상태들도 정해진 초기 상태를 갖습니다. 따라서 $N$개의 프로세스가 존재하는 경우 서로 다른 Initial Configuration의 수는 $2^N$개가 됩니다.

### Event와 Schedule

FLP에서 시스템의 실행은 Event의 연속으로 표현됩니다. Event는 다음과 같이 표현합니다.

$$
e=(p,m)
$$

프로세스 $p$가 메시지 $m$을 수신하고 이에 따라 자신의 상태를 변경한 뒤 필요에 따라 유한개의 메시지를 전송하는 하나의 Step입니다. $m=\varnothing$인 경우는 실제 메시지를 수신하지 않고 Step을 수행하는 경우에 해당합니다.

프로세스들은 결정론적으로 동작하므로 현재 Configuration $C$와 적용할 Event $e$가 주어지면 다음 Configuration도 결정됩니다.

$$
C'=e(C)
$$

예를들어 현재 메시지 버퍼에 $p$에게 전달할 메시지 $m$이 들어있다면 Event $(p,m)$을 적용할 수 있습니다. 비동기 모델에선 다른 메시지를 먼저 전달할 수도 있고, $p$에게 아무런 메시지를 전달하지 않은 채 Step을 수행하게 할 수도 있습니다. 프로세스의 동작은 결정론적이지만 어떠한 순서로 Event가 발생할지는 결정되어 있지 않습니다.

이러한 Event들의 순서를 Schedule이라고 합니다. $\sigma=(e_1,e_2,\ldots,e_k)$가 $C$에서 실행 가능한 유한 Schedule이라면,

$$
\sigma(C)=e_k(\cdots e_2(e_1(C))\cdots)
$$

로 표현할 수 있습니다. 여기서 $C$로부터 어떠한 유한 Schedule을 통해 $C'$에 도달할 수 있다면 $C'$는 $C$로부터 Reachable하다고 합니다. 논문에서 Accessible Configuration이라 함은 어떤 Initial Configuration으로부터 도달할 수 있는 Configuration을 의미합니다.

저는 FLP의 증명을 이해하는데 있어 Configuration과 Event를 구분해서 생각하는 것이 꽤 중요하다고 생각합니다. 이후의 증명에서는 알고리즘의 내부 동작 자체보다는 Event의 순서를 변경했을 때 Configuration들이 어떻게 연결되는지를 주로 다루게 됩니다.

### Admissible Run과 Consensus의 조건

무한 Run에서 무한히 많은 Step을 수행하는 프로세스를 Nonfaulty라고 정의합니다. 반대로 유한개의 Step만 수행하고 이후에는 실행되지 않는 프로세스는 Faulty입니다.

FLP에서 Admissible Run은 다음 두 조건을 만족하는 실행입니다.

* Faulty Process의 수가 최대 하나입니다.
* Nonfaulty Process에게 전송된 모든 메시지는 결국 전달됩니다.

따라서 단순히 모든 프로세스의 실행을 멈추거나 특정 메시지를 영원히 전달하지 않는 방식으로 합의를 방해하는 것은 Admissible Run을 구성한 것이 아닙니다. 이후 FLP에서 구성하고자 하는 실행은 위의 두 조건을 만족하면서도 결정이 이루어지지 않는 실행입니다.

Consensus의 조건에도 한가지 재미있는 부분이 있습니다. 우리가 흔히 알고 있는 Consensus의 조건은 Agreement, Validity, Termination입니다. FLP 원문에서는 불가능성을 보다 일반적으로 보이기 위해 상당히 약한 조건을 사용합니다.

Partial Correctness를 다음과 같이 정의합니다.

1. 도달 가능한 어느 Configuration에서도 서로 다른 두 결정값이 존재할 수 없습니다.
2. 0이 결정되는 실행과 1이 결정되는 실행이 각각 존재합니다.

두번째 조건은 모든 프로세스의 입력이 $v$라면 반드시 $v$를 결정해야 한다는 일반적인 Validity 조건보다 약합니다. 단순히 모든 상황에서 0만을 결정하는 알고리즘과 같은 것을 제외하기 위한 조건입니다.

그리고 모든 Admissible Run에서 적어도 하나의 프로세스가 결정한다면 이 프로토콜은 하나의 Fault에 대해 Totally Correct하다고 합니다. 정상적인 프로세스 모두가 결정할 것까지 요구하지 않고 단 하나의 프로세스라도 결정할 것을 요구하는 것입니다.

이렇게 약하게 정의한 Consensus에 대해서도 FLP의 불가능성 정리가 성립합니다.

## Bivalent와 Univalent

증명을 살펴보기 전에 Valency라는 개념을 이해할 필요가 있습니다.

어떤 Configuration $C$가 주어졌을 때, 앞으로 가능한 여러 Schedule들을 고려해 봅시다. 아직 누구도 결정하지 않았고 이후의 메시지 전달 순서에 따라 0을 결정할 수도 있으며 1을 결정할 수도 있는 경우가 있을 것입니다. 반면 아직 누구도 결정하지 않았더라도 이후 어떠한 실행을 통해 결정을 내리든 0만이 결정될 수 있는 경우도 있을 것입니다.

$C$에서 도달할 수 있는 모든 Configuration들의 결정값을 모은 집합을 $V(C)$라 하면,

$$
V(C)=\{v\in\{0,1\}\mid
\exists \sigma,\ \exists p:\ y_p(\sigma(C))=v\}
$$

로 나타낼 수 있습니다. 여기서 $\sigma$는 유한 Schedule이고, $y_p(\sigma(C))$는 해당 Configuration에서 프로세스 $p$의 결정 레지스터를 의미합니다.

* $V(C)=\{0\}$ : 0-valent
* $V(C)=\{1\}$ : 1-valent
* $V(C)=\{0,1\}$ : Bivalent

증명에서는 일단 하나의 Crash를 허용하면서도 Totally Correct한 프로토콜 $P$가 존재한다고 가정합니다. 그렇다면 임의의 Accessible Configuration에서 Admissible Run을 이어가는 것이 가능하고, 그 실행에서는 결국 어떠한 값이 결정되어야 하므로 $V(C)$는 공집합이 될 수 없습니다.

여기서 Bivalent라는 것은 이미 두 프로세스가 서로 다른 값을 결정했다는 의미가 아닙니다. 동일한 현재 상태에서 서로 다른 두 미래의 실행이 존재한다는 것입니다.

Valency에 대해 이후 계속해서 사용하게 될 성질이 하나 있습니다. $C'$이 $C$에서 Reachable하다면,

$$
V(C')\subseteq V(C)
$$

가 성립합니다. $C'$에서 실행할 수 있는 모든 Schedule은 $C$에서도 먼저 $C'$에 도달한 뒤 실행할 수 있기 때문입니다.

예를들어 $C$가 0-valent라면 이후 도달할 수 있는 모든 Configuration 역시 0-valent여야 합니다. $C'$에서 1을 결정할 수 있다면 $C$에서도 1을 결정할 수 있는 Schedule이 존재하게 됩니다.

결정 레지스터가 한번 기록되면 변경되지 않으며 Agreement를 만족해야 한다는 점까지 생각해 보면, 실제로 어떤 프로세스가 결정한 Configuration은 반드시 Univalent입니다. 따라서 이후 증명에서 모든 Configuration이 Bivalent인 실행을 구성할 수 있다면 그 실행에서는 누구도 결정할 수 없다는 것을 알 수 있습니다.

## Lemma 1. Event 순서의 교환

먼저 논문의 첫번째 Lemma는 서로 다른 프로세스들이 수행하는 Schedule의 순서를 바꿀 수 있다는 성질에 대해 다룹니다.

어떤 Configuration $C$에서 두 개의 유한 Schedule $\sigma_1$, $\sigma_2$를 각각 적용할 수 있고, 각 Schedule에서 Step을 수행하는 프로세스들의 집합이 서로소라고 가정합니다.

$$
C_1=\sigma_1(C),\qquad
C_2=\sigma_2(C)
$$

그렇다면,

$$
\sigma_2(C_1)=\sigma_1(C_2)=C_3
$$

가 성립합니다.

![서로소인 두 Schedule의 교환](/images/flp/lemma1.svg)

이 성질이 왜 성립하는지 Event 두개를 통해 먼저 생각해 봅시다. $e_1=(p,m_1)$과 $e_2=(q,m_2)$가 모두 $C$에서 적용 가능하고 $p\neq q$라고 하겠습니다.

$e_1$을 적용하면 $p$의 내부 상태가 변경되고 메시지 버퍼에서 $m_1$이 제거되며 $p$가 전송하는 메시지들이 추가됩니다. 그런데 이 과정에서 $q$의 내부 상태나 원래 $q$에게 전달할 수 있었던 메시지 $m_2$는 사라지지 않습니다. 따라서 $e_2$를 그대로 적용할 수 있습니다.

반대로 $e_2$를 먼저 적용하더라도 $p$의 상태는 변하지 않으므로 동일한 $e_1$을 적용할 수 있습니다. 두 프로세스의 상태 변경 결과는 같고 메시지 버퍼에서도 같은 메시지들이 제거되고 같은 메시지들이 추가됩니다. 새롭게 생성된 메시지는 당장 전달할 필요가 없기 때문에 이러한 순서의 교환이 가능합니다.

두 Schedule을 구성하는 프로세스들의 집합이 서로소인 경우에도 같은 논리를 각각의 Event에 반복하여 적용할 수 있습니다. 각각의 Schedule 내부에서 발생하는 Event들의 순서는 유지한 채 두 Schedule의 상대적인 실행 순서를 변경하는 것입니다.

이때 두 Schedule은 각각 처음의 $C$에서 실행 가능해야 합니다. 예를들어 $\sigma_1$에서 새롭게 생성된 메시지를 수신해야만 $\sigma_2$가 실행될 수 있다면 해당 메시지를 받는 Event를 미리 실행할 수는 없습니다. Lemma 1은 이러한 경우까지 순서를 교환할 수 있다는 성질은 아닙니다.

이 Lemma의 역할은 이후 증명에서 같은 Configuration에 도달하는 두 개의 다른 경로를 구성하는 데 있습니다.

## Lemma 2. Bivalent Initial Configuration의 존재

두번째 Lemma부터 본격적으로 FLP의 증명에 대해 다루게 됩니다. 먼저 증명하고자 하는 것은 다음과 같습니다.

> 하나의 Crash에 대해 Totally Correct한 Consensus 프로토콜에는 적어도 하나의 Bivalent Initial Configuration이 존재합니다.

가령 모든 Initial Configuration이 Univalent라고 가정해 봅시다. 이 경우 시스템의 초기 상태만 주어지면 이후 어떤 순서로 메시지들이 전달되고 어떤 프로세스가 Crash하더라도 결국 결정할 값은 정해져 있게 됩니다.

앞서 살펴보았던 Partial Correctness에 의해 0이 결정될 수 있는 Initial Configuration과 1이 결정될 수 있는 Initial Configuration이 모두 존재합니다. 지금은 모든 Initial Configuration이 Univalent라고 가정하고 있으니, 이 중 하나는 0-valent이고 다른 하나는 1-valent입니다.

### Initial Configuration의 체이닝

Initial Configuration은 각 프로세스들의 초기 입력값을 순서대로 나열한 벡터로 나타낼 수 있습니다. 예를들어 3개의 프로세스가 있다면 $(0,0,0)$, $(1,0,0)$, $(1,1,0)$과 같이 나타낼 수 있습니다.

두 Initial Configuration이 오직 한 프로세스의 초기값에서만 차이를 보인다면 이들을 Adjacent하다고 정의합니다. 이렇게 정의하면 어떤 두 Initial Configuration이 주어지더라도 서로 다른 초기값을 하나씩 변경하는 방식으로 두 Configuration을 연결할 수 있습니다.

보다 일반적으로 두 초기 입력 벡터 $x$와 $z$가 서로 다른 $k$개의 위치를 갖는다면, 그 위치의 값을 한개씩 바꾸어 총 $k$개의 간선을 가지는 Chain을 만들 수 있습니다. 입력 벡터들의 공간을 생각해 보면 $N$차원의 Hypercube에서 두 꼭짓점을 연결하는 경로를 구성하는 것과 같습니다.

0-valent인 Initial Configuration에서 출발하여 1-valent인 Initial Configuration까지 이러한 Chain을 구성해 봅시다. 모든 Initial Configuration이 Univalent라고 가정했으니 중간에 있는 Configuration들도 모두 0-valent이거나 1-valent입니다.

![초기값을 하나씩 바꾸어 연결한 Initial Configuration](/images/flp/lemma2-chain.svg)

위 그림은 일반적인 unanimity validity를 만족하는 세 프로세스의 경우를 예로 든 것입니다. FLP의 증명에서는 두 끝점이 반드시 $(0,0,0)$과 $(1,1,1)$일 필요는 없고 각각 다른 결정값을 가질 수 있는 Initial Configuration이면 충분합니다.

0에서 시작해서 1로 끝나는 유한개의 값의 연속이 있다면 중간에 적어도 한번은 0에서 1로 바뀌는 인접한 두 지점이 존재해야 합니다.

따라서 위와 같은 Chain에서 서로 Adjacent하면서 다른 Valency를 가지는 두 Initial Configuration $C_0$, $C_1$을 찾을 수 있습니다.

$$
V(C_0)=\{0\},\qquad V(C_1)=\{1\}
$$

이 두 Configuration에서 초기값이 다른 프로세스를 $p$라고 해보겠습니다. 이때 $p$를 제외한 나머지 모든 프로세스의 초기 상태는 완전히 같으며 메시지 버퍼도 동일하게 비어있습니다.

### $p$가 처음부터 실행되지 않는다면?

이제 $C_0$에서 실행을 시작하되 프로세스 $p$가 처음부터 한개의 Step도 수행하지 않는 Run을 생각해 봅시다. 나머지 프로세스들은 계속해서 실행되고 자신들에게 전송된 메시지를 결국 모두 수신합니다.

Faulty Process가 하나뿐이므로 Admissible Run입니다. 프로토콜 $P$가 Totally Correct하다는 가정에 의해 나머지 프로세스 중 적어도 하나는 언젠가 결정을 해야 합니다.

결정이 발생한 시점까지의 유한 Schedule을 $\sigma$라고 하겠습니다. $C_0$가 0-valent이므로 $\sigma(C_0)$에서 결정된 값은 0입니다.

그런데 동일한 Schedule $\sigma$를 $C_1$에도 적용할 수 있을까요?

![p의 Step을 제외한 동일한 실행](/images/flp/lemma2-indistinguishable.svg)

두 Configuration에서 다른 부분은 $p$의 초기값 뿐입니다. 그런데 $\sigma$에서 $p$는 어떤 Step도 수행하지 않으므로 그 초기값에 따른 메시지를 전송할 기회조차 갖지 못합니다.

이를 각각의 Event에 대해 생각해 보면,

1. 처음에는 $p$를 제외한 모든 프로세스의 내부 상태와 메시지 버퍼가 같습니다.
2. $\sigma$의 다음 Event를 수행하는 프로세스 $q$는 항상 $p$와 다릅니다. 두 실행에서 $q$의 내부 상태와 수신하는 메시지가 같으므로 결정론적인 프로세스 $q$는 동일한 상태로 전이하고 동일한 메시지들을 전송합니다.
3. 따라서 그 다음 Configuration에서도 $p$의 내부 상태를 제외한 나머지 부분은 동일합니다.

이를 $\sigma$의 모든 Event에 대해 반복할 수 있습니다. 결국 $\sigma(C_0)$에서 0을 결정했던 프로세스는 $\sigma(C_1)$에서도 동일하게 0을 결정하게 됩니다.

$$
0\in V(C_1)
$$

하지만 $C_1$은 1-valent라고 가정했었습니다. 모순이 발생합니다.

$$
\therefore\quad
\exists C_{\mathrm{init}}:\ 
V(C_{\mathrm{init}})=\{0,1\}
$$

여기서 사용한 논리는 이후 여러 분산 알고리즘들의 불가능성 증명에서 상당히 자주 등장합니다. 시스템 전체의 관점에서는 두 초기 상태가 서로 다르지만, 특정 프로세스가 실행되지 않는 동안 나머지 프로세스들이 관측하는 실행은 구별할 수 없습니다. 이를 Indistinguishability라고 합니다.

이렇게 Bivalent Initial Configuration의 존재를 증명했습니다. 그런데 Bivalent인 상태에서 시작하더라도 이후 계속 실행하다 보면 언젠가는 0-valent나 1-valent로 전이할 수 있지 않을까요? 이제 증명해야 할 것은 Bivalent인 상태를 계속해서 유지할 수 있는가에 대한 문제입니다.

## Lemma 3. Bivalence를 유지하는 Schedule

개인적으로 FLP 논문에서 가장 재미있는 부분이라고 생각하는 Lemma입니다. 처음 이 Lemma를 읽을 때에는 왜 특정 Event 하나를 정해놓고 집합들을 구성하는지 이해하기가 조금 어려울 수 있습니다.

Bivalent Configuration $C$에서 어떤 Event를 적용했을 때 다시 Bivalent Configuration에 도달할 수 있다는 것만 보이면 충분할 것처럼 보입니다. 하지만 이 방법으로 무한 실행을 구성한다면 어떤 프로세스는 영원히 실행되지 않을 수도 있고, 특정 메시지는 계속해서 전달되지 않을 수도 있습니다. 이렇게 구성된 실행은 앞서 정의했던 Admissible Run이 아닐 수 있습니다.

그래서 Lemma 3에서는 현재 적용 가능한 Event 하나를 임의로 선택하고, 이 Event를 결국 실행하면서도 Bivalence를 유지할 수 있다는 것을 보입니다.

$C$가 Bivalent Configuration이고 $e=(p,m)$이 $C$에서 적용 가능한 Event라고 하겠습니다.

먼저 $C$에서 Event $e$를 제외한 다른 Event들만 적용해서 도달할 수 있는 Configuration들의 집합을 $\mathcal C$라고 정의합니다.

$$
\mathcal C=
\{\tau(C)\mid \tau \text{ does not apply } e\}
$$

여기서 $\tau$는 빈 Schedule도 포함합니다. 따라서 $C$ 자체도 $\mathcal C$에 속합니다.

그리고 $\mathcal C$에 속하는 각 Configuration에서 $e$를 적용한 결과들의 집합을 $\mathcal D$라고 하겠습니다.

$$
\mathcal D=e(\mathcal C)=
\{e(E)\mid E\in\mathcal C\}
$$

$\mathcal C$를 구성하는 과정에서는 선택한 메시지의 전달을 미루었기 때문에 $e$는 여전히 적용 가능합니다. $m=\varnothing$인 경우에도 해당 Event는 항상 적용할 수 있습니다. 동일한 내용을 가진 메시지가 여러개 있는 경우에는 미루기로 한 메시지의 개별 발생을 구분해서 생각하면 됩니다.

Lemma 3에서 증명하고자 하는 것은 다음과 같습니다.

$$
\exists D\in\mathcal D:\quad V(D)=\{0,1\}
$$

즉 $e$를 즉시 적용하지 않고 먼저 다른 Event들을 유한번 실행한 뒤 마지막에 $e$를 적용하는 방식으로 다시 Bivalent인 상태에 도달할 수 있다는 것입니다.

### Proof 1. $\mathcal D$에 0-valent와 1-valent가 모두 존재함을 보이기

Lemma 2와 마찬가지로 귀류법을 이용합니다. $\mathcal D$ 안에는 Bivalent인 Configuration이 하나도 없다고 가정해 봅시다. 그러면 $\mathcal D$의 모든 원소는 0-valent 또는 1-valent입니다.

$C$는 Bivalent이므로 $C$로부터 0을 결정하는 Configuration $E_0$와 1을 결정하는 Configuration $E_1$에 각각 도달할 수 있습니다. 일반화하여 $E_i$를 $i$를 결정한 Configuration이라 하겠습니다. 이들은 각각 $i$-valent입니다.

$C$에서 $E_i$까지 도달하는 Schedule을 하나 선택한 후 이 Schedule에서 $e$가 사용되었는지 여부에 따라 구분합니다.

**Case 1. $e$를 사용하지 않고 $E_i$에 도달한 경우**

이 경우 $E_i$는 $\mathcal C$에 속하므로 $E_i$에 $e$를 적용해서 $\mathcal D$의 원소를 만들 수 있습니다.

$$
F_i=e(E_i)\in\mathcal D
$$

$E_i$가 $i$-valent이므로 그 이후의 상태인 $F_i$도 $i$-valent입니다.

$$
C\xrightarrow{\tau} E_i
\xrightarrow{e} F_i
$$

**Case 2. $e$를 사용하여 $E_i$에 도달한 경우**

이 경우 해당 Schedule에서 $e$가 처음 적용되는 지점을 찾아봅시다. 그 직전 Configuration을 $F_i'$라 하고 $e$를 적용한 직후를 $F_i$라 하겠습니다.

$$
C\xrightarrow{\tau_1} F_i'
\xrightarrow{e} F_i
\xrightarrow{\tau_2} E_i
$$

$F_i'$에 도달하기까지는 $e$가 적용된 적이 없으므로 $F_i'\in\mathcal C$이고 따라서 $F_i\in\mathcal D$입니다.

그리고 $F_i$에서 $E_i$에 도달할 수 있으니 $i\in V(F_i)$입니다. 이때 처음에 $\mathcal D$의 모든 Configuration은 Univalent라고 가정하였으므로 $F_i$는 $i$-valent일 수 밖에 없습니다.

이 두 경우를 각각 $i=0$과 $i=1$에 대해 적용하면 $\mathcal D$ 안에서 0-valent인 Configuration $F_0$와 1-valent인 Configuration $F_1$을 찾을 수 있습니다.

$$
F_0,F_1\in\mathcal D,\qquad
V(F_0)=\{0\},\quad V(F_1)=\{1\}
$$

### Proof 2. 서로 다른 Valency를 만드는 두 인접한 Configuration 찾기

이제 Lemma 2에서 사용했던 Chain과 유사한 구성을 다시 사용합니다.

$F_0,F_1$은 $\mathcal D$의 원소이므로 각각 $e$가 적용되기 직전의 Configuration $F_0',F_1'\in\mathcal C$가 존재합니다.

$$
F_0=e(F_0'),\qquad F_1=e(F_1')
$$

$\mathcal C$ 안에 있는 Configuration은 정의에 의해 모두 $C$에서 $e$를 사용하지 않고 도달할 수 있습니다. 따라서 $C$에서 $F_0'$까지의 경로와 $C$에서 $F_1'$까지의 경로를 이어붙이면, $F_0'$에서 $F_1'$까지 서로 이웃하는 Configuration들의 유한 Chain을 만들 수 있습니다.

이때 Chain의 앞부분을 역방향으로 따라간다는 것이 실제 시스템에서 Event를 역으로 실행한다는 의미는 아닙니다. 한 Event로 연결되어 있는 두 Configuration을 이웃으로 보고 Configuration 그래프의 연결관계를 이용하는 것입니다.

이 Chain을 $(K_0,K_1,\ldots,K_k)$라 하겠습니다.

$$
K_0=F_0',\qquad K_k=F_1'
$$

이제 Chain 위의 각 Configuration에 $e$를 적용해 봅시다. 결과는 모두 $\mathcal D$ 안에 존재하고, 귀류법의 가정에 의해 모두 Univalent입니다.

![e를 적용하기 전의 Chain과 적용 후의 Valency](/images/flp/lemma3-boundary.svg)

위쪽의 Chain은 $\mathcal C$의 Configuration들 사이의 연결관계를 나타냅니다. 아래쪽의 Configuration들은 각 위치에서 독립적으로 $e$를 적용한 결과입니다. 아래쪽에 동일한 순서의 실행 경로가 존재한다는 것은 아직 증명하지 않았습니다.

맨 처음에는 0-valent이고 맨 마지막에는 1-valent이므로 중간에 Valency가 바뀌는 경계가 존재합니다. 그 경계의 두 Configuration을 $C_0,C_1$이라고 하고 이 둘을 연결하는 하나의 Event를 $e'=(p',m')$이라 하겠습니다.

논문에서는 일반성을 잃지 않고 $C_0$에 $e'$를 적용하면 $C_1$이 된다고 가정합니다. 실제 간선의 방향이 반대인 경우엔 아래 증명에서 0과 1의 역할을 바꾸면 동일하게 모순이 발생하기 때문입니다.

$$
C_1=e'(C_0)
$$

그리고 각각에 $e$를 적용한 Configuration을 $D_0,D_1$이라고 하면,

$$
D_0=e(C_0),\qquad D_1=e(C_1)
$$

$$
V(D_0)=\{0\},\qquad V(D_1)=\{1\}
$$

가 됩니다.

즉 $C_0$에서 바로 $e$를 적용하는 경우와 $e'$를 적용한 후 $e$를 적용하는 경우에 따라 결정할 수 있는 값이 완전히 달라집니다. 이제 이 두 Event가 어떠한 프로세스에서 수행되는지에 따라 구분하여 모순을 이끌어내면 됩니다.

### Proof 3. $p'\neq p$인 경우

먼저 $e$와 $e'$가 서로 다른 프로세스에서 수행되는 Event라고 가정해 봅시다.

![서로 다른 프로세스의 Event를 교환](/images/flp/lemma3-different-process.svg)

앞서 Lemma 1에서 서로 다른 프로세스들이 수행하는 Schedule의 순서를 변경할 수 있다는 것을 보였습니다. $e$와 $e'$는 모두 $C_0$에서 적용 가능하므로,

$$
e'(e(C_0))=e(e'(C_0))
$$

가 성립합니다.

우변의 $e'(C_0)$는 $C_1$이고 $e(C_1)$은 $D_1$이므로, 이 식을 다시 정리하면,

$$
e'(D_0)=D_1
$$

이 됩니다. 위 그림의 점선이 Lemma 1에 의해 만들어진 경로입니다.

그런데 $D_0$는 0-valent이고 $D_1$은 1-valent입니다. 0-valent인 Configuration에서 $e'$ 하나를 실행하여 1-valent인 Configuration에 도달할 수 있다는 것이 됩니다. Valency의 정의상 이러한 전이는 불가능합니다.

따라서 $e'$와 $e$가 서로 다른 프로세스에서 수행되는 경우에는 $\mathcal D$ 안에 Bivalent Configuration이 없다는 가정이 성립할 수 없습니다.

### Proof 3-2. $p'=p$인 경우

이제 $e$와 $e'$가 동일한 프로세스 $p$에서 수행되는 경우를 생각해 봅시다. 두 Event가 모두 $p$의 상태를 변경하므로 이전과 같은 방식으로 순서를 바꿀 수는 없습니다.

이 부분에서 다시 하나의 프로세스가 Crash할 수 있다는 조건을 사용합니다.

$C_0$에서 시작하여 $p$가 더 이상 Step을 수행하지 않는 Admissible Run을 구성해 보겠습니다. $p$를 제외한 나머지 프로세스들만 실행하는 경우에도 $P$는 결정을 해야 하므로 결정이 발생하는 시점까지의 유한 Schedule $\sigma$가 존재합니다.

$$
A=\sigma(C_0)
$$

여기서 $A$는 이미 어떤 프로세스가 결정을 한 Configuration입니다. 따라서 $A$는 Univalent여야 합니다.

그런데 $\sigma$에서는 $p$가 한개의 Step도 수행하지 않았고 $e$와 $e'$에서는 오직 $p$만 Step을 수행합니다. 이제 $\sigma$와 두 Event들의 상대적인 순서를 변경하는 것이 가능해집니다.

![같은 프로세스의 Event와 p가 없는 Schedule](/images/flp/lemma3-same-process.svg)

먼저 그림의 왼쪽을 살펴보겠습니다. $C_0$에서 $e$를 적용하면 $D_0$입니다. 여기서 $\sigma$를 적용한 결과를 $E_0$라 하겠습니다.

$$
E_0=\sigma(D_0)=\sigma(e(C_0))
$$

$D_0$가 0-valent이므로 $E_0$ 역시 0-valent입니다. Lemma 1을 이용해 $e$와 $\sigma$의 순서를 바꾸어 보면,

$$
E_0=e(\sigma(C_0))=e(A)
$$

가 됩니다.

즉 $A$에서 $e$를 적용함으로써 0-valent인 Configuration에 도달할 수 있습니다.

다음으로 그림의 오른쪽을 살펴보겠습니다. $C_0$에 $e'$를 적용한 후 $e$를 적용하면 $D_1$입니다. 여기서 $\sigma$를 적용한 결과를 $E_1$이라 하면,

$$
E_1=\sigma(D_1)=\sigma(e(e'(C_0)))
$$

이고 $D_1$가 1-valent이므로 $E_1$ 역시 1-valent입니다.

이때 $e'$와 $e$를 하나의 Schedule로 생각해 봅시다. 이 Schedule에서 Step을 수행하는 프로세스는 오직 $p$이고 $\sigma$는 $p$를 제외한 프로세스들로 구성됩니다. 따라서 Lemma 1을 이용하여 전체 Schedule의 순서를 변경할 수 있습니다.

$$
\begin{aligned}
E_1
&=\sigma(e(e'(C_0)))\\
&=e(e'(\sigma(C_0)))\\
&=e(e'(A))
\end{aligned}
$$

즉 $A$에서 이번에는 $e'$를 적용한 뒤 $e$를 적용함으로써 1-valent인 Configuration에 도달할 수 있습니다.

지금까지 얻은 관계를 다시 정리해 보면,

$$
\begin{aligned}
A&\xrightarrow{e} E_0
&&\quad V(E_0)=\{0\}\\
A&\xrightarrow{e'} e'(A)\xrightarrow{e} E_1
&&\quad V(E_1)=\{1\}
\end{aligned}
$$

이므로 $A$에서 0을 결정하는 실행과 1을 결정하는 실행이 모두 존재합니다.

$$
V(A)=\{0,1\}
$$

그런데 $A$는 $\sigma$의 정의에 의해 이미 어떤 프로세스가 결정을 내린 Configuration이었습니다. 결정이 이루어졌으니 Univalent여야 하는데 Bivalent라는 결론을 얻었습니다.

이 부분의 $\sigma$는 $p$가 계속 Crash한 상태로 있어야 한다는 것을 요구하는 Schedule이 아닙니다. $p$를 실행하지 않아도 결정할 수 있어야 한다는 가정으로부터 얻은 유한한 실행입니다. 이후 $p$를 다시 실행하는 경로를 생각할 수 있는 것은 비동기 시스템에서 이 유한한 구간 동안 단순히 $p$의 실행을 늦추었을 가능성도 있기 때문입니다.

두 경우에서 모두 모순이 발생하였으므로 처음의 가정, 즉 $\mathcal D$에 Bivalent Configuration이 존재하지 않는다는 가정이 거짓임을 보였습니다.

$$
\boxed{\exists D\in\mathcal D:\quad V(D)=\{0,1\}}
$$

이제 어떤 Bivalent Configuration에서 어떠한 적용 가능한 Event를 고르더라도, 해당 Event를 마지막에 실행하면서 다시 Bivalent Configuration에 도달할 수 있다는 것을 알게 되었습니다.

## Theorem 1. 무한히 Bivalence를 유지하는 실행

이제 앞서 살펴본 Lemma들을 결합할 차례입니다.

Lemma 2에 의해 Bivalent인 Initial Configuration $B_0$가 존재합니다. Lemma 3에 의해 이 Configuration에서 어떤 Event $e_0$을 선택하더라도 먼저 유한 Schedule $\tau_0$를 적용하고 이후 $e_0$을 적용하는 방식으로 또 다른 Bivalent Configuration $B_1$을 구성할 수 있습니다.

$$
B_1=e_0(\tau_0(B_0))
$$

$B_1$ 역시 Bivalent이므로 동일한 논리를 다시 적용할 수 있습니다.

$$
B_{k+1}=e_k(\tau_k(B_k))
$$

이렇게 계속 실행을 구성하면 무한히 Bivalent Configuration에 도달하는 실행을 만들 수 있습니다. 각 Stage의 마지막 Configuration이 Bivalent라면 그 Stage 중간의 Configuration들도 모두 Bivalent여야 합니다. 중간에 한번이라도 Univalent가 되었다면 이후 다시 Bivalent가 될 수 없기 때문입니다.

그런데 앞서 살펴보았듯 FLP에서 증명해야 할 것은 단순히 무한 실행이 존재한다는 것이 아니었습니다. Admissible Run이면서도 결정이 이루어지지 않아야 합니다.

논문에서는 이를 위해 프로세스들을 하나의 Queue에 넣어 순서대로 처리하는 방식을 사용합니다. 처음 Queue의 순서는 임의로 정합니다.

$$
[p_1,p_2,\ldots,p_N]
$$

각 Stage에서는 다음과 같이 Event를 결정합니다.

1. Queue의 맨 앞에 있는 프로세스 $p$를 선택합니다.
2. 현재 메시지 버퍼에서 $p$에게 전송된 메시지 중 가장 오래된 메시지 $m$을 선택합니다. 해당하는 메시지가 없다면 $m=\varnothing$으로 둡니다.
3. $e=(p,m)$을 선택하고 Lemma 3을 적용합니다. 유한개의 Event를 먼저 수행한 뒤 마지막에 $e$를 수행하여 다시 Bivalent인 Configuration에 도달합니다.
4. $p$를 Queue의 맨 뒤로 이동시킨 뒤 다음 Stage를 시작합니다.

![각 Stage에서 지정된 Event를 처리하며 Bivalence 유지](/images/flp/fair-schedule.svg)

이 그림에서 $\tau_k$에 포함되는 Event들은 얼마든지 달라질 수 있습니다. 우리가 각 Stage에서 지정하는 것은 마지막에 실행해야 할 $e_k$입니다.

이렇게 구성하면 모든 프로세스가 적어도 $N$개의 Stage마다 한번씩은 지정된 Step을 수행하므로 무한히 많은 Step을 수행합니다. 또한 각 프로세스가 선택될 때 가장 오래된 미전달 메시지를 하나씩 처리하므로 어느 메시지에 대해서도 그 메시지보다 먼저 전송된 유한개의 메시지가 모두 처리된 이후에는 결국 전달되게 됩니다. 나중에 새롭게 발생한 메시지들은 앞서 선택된 메시지의 전달을 영원히 미룰 수 없습니다.

따라서 구성한 실행에는 실제로 Crash하는 프로세스조차 존재하지 않으며, 모든 메시지도 결국 전달됩니다. 그런데 모든 Configuration이 Bivalent이기 때문에 어떤 프로세스도 결정을 하지 못합니다.

Totally Correct하다는 처음의 가정과 모순됩니다.

$$
\therefore\quad
\text{No deterministic consensus protocol is totally correct}
$$

$$
\text{in the asynchronous model with one possible crash.}
$$

이 증명에서 조금 신기한 점은 단 하나의 Crash를 허용하는 조건을 이용해 실제로는 Crash가 발생하지 않는 실행에서도 합의가 이루어지지 않을 수 있다는 것을 보였다는 점입니다. Lemma 2와 Lemma 3에서 어떤 프로세스가 실행되지 않더라도 결정을 해야 한다는 조건을 이용해 Configuration 사이의 관계를 구성하고, 마지막에서는 모든 프로세스를 계속 실행시키면서도 결정이 발생하지 않는 Schedule을 구성했습니다.

## FLP를 어떻게 우회할 수 있을까?

FLP를 이해하고 나면 이후 등장하는 Consensus 프로토콜들을 공부할 때 조금 다른 관점에서 바라볼 수 있습니다. 각 프로토콜의 Safety와 Liveness를 보면서 특히 Liveness의 증명에서 어떠한 가정을 추가하고 있는지에 관심을 갖게 됩니다.

우선 가장 쉽게 생각해 볼 수 있는 것은 시스템의 비동기성에 제약을 두는 것입니다. 메시지의 최대 지연시간과 프로세스의 처리시간에 상한을 둘 수 있다면, FLP에서처럼 특정 메시지나 프로세스의 실행을 임의로 길게 미루는 Schedule을 구성할 수 없게 됩니다.

실제 분산 시스템에서는 처음부터 이러한 시간의 상한을 보장하기가 어려우니 Partial Synchrony 모델을 많이 사용합니다. [Dwork, Lynch, Stockmeyer의 논문](https://doi.org/10.1145/42282.42283)에서는 시간의 상한이 존재하지만 미리 알 수 없는 모델과, 알려지지 않은 특정 시점 이후에 상한이 성립하는 모델을 다룹니다. 후자의 경우 흔히 Global Stabilization Time(GST)이라고 하는 시점 이후에는 네트워크와 프로세스의 실행에 일정한 상한이 존재한다고 가정합니다.

PBFT나 HotStuff 등의 프로토콜에서도 이러한 관점에서 Safety와 Liveness의 조건을 살펴볼 수 있습니다. 네트워크가 상당히 불안정한 동안에도 서로 다른 값을 결정하지 않도록 하고, 충분히 안정화된 구간에서 정상적인 리더를 중심으로 합의가 진행되도록 하는 것입니다.

또 다른 방법은 프로세스들에게 추가적인 정보를 제공하는 Oracle을 두는 것입니다. FLP에서 두 Initial Configuration을 구별할 수 없었던 이유를 다시 생각해 보면, 나머지 프로세스들은 실행되지 않는 $p$가 실제로 Crash했는지 단순히 지연되고 있는지 알 수 없었습니다.

어떤 프로세스가 Crash했는지 알 수 있는 Oracle이 있다면 상황은 달라질 수 있습니다. 그런데 Consensus를 해결하기 위해 모든 Crash를 즉각적이고 정확하게 알아야 할까요? 필요한 순간에 모든 프로세스가 공통으로 신뢰할 수 있는 살아있는 프로세스 하나를 알아낼 수 있다면 어떨까요?

Randomized Consensus의 경우에는 프로세스가 결정론적으로 동작한다는 가정을 바꿉니다. FLP의 실행 구성에서 Event와 현재 상태가 주어지면 다음 상태가 결정된다는 성질을 계속 사용했는데, 프로세스가 무작위적인 선택을 수행한다면 가능한 실행을 분석하는 방식도 달라집니다. 적절한 adversary 모델 아래에서 확률 1로 종료하는 것을 목표로 할 수 있습니다. Ben-Or의 [Another Advantage of Free Choice](https://doi.org/10.1145/800221.806707)가 이 방향의 대표적인 초기 연구입니다.

## 다음으로 살펴볼 CHT

저는 위의 방법들 중에서도 Oracle을 이용하는 방법에 대해 상당히 관심이 있습니다. 분산 시스템에서 합의를 수행하기 위해 Fault에 대한 정보가 얼마나 필요한지에 대해 생각해 볼 수 있기 때문입니다.

Chandra와 Toueg는 Failure Detector를 통해 비동기 시스템의 Consensus를 해결하는 문제를 다루었고, 이후 Chandra, Hadzilacos, Toueg는 [The Weakest Failure Detector for Solving Consensus](https://doi.org/10.1145/234533.234549)라는 논문에서 Consensus를 해결할 수 있는 가장 약한 Failure Detector에 대해 다룹니다.

CHT의 결과는 일반적으로 $\Omega$라는 Eventual Leader Failure Detector를 통해 많이 설명됩니다. 각 프로세스에게 프로세스 ID 하나를 출력하는 Oracle을 제공하는데, 처음에는 출력값이 서로 다를 수도 있고 시간이 지나면서 변경될 수도 있습니다. 다만 언젠가 모든 정상 프로세스에서 동일한 정상 프로세스의 ID를 계속해서 출력하게 됩니다.

이를 수식으로 나타내면 $\Omega_p(t)$가 시점 $t$에서 정상 프로세스 $p$의 Oracle 출력일 때,

$$
\exists t_0,\ \exists \ell\in Correct:
\quad
\forall p\in Correct,\ \forall t\geq t_0,\ 
\Omega_p(t)=\ell
$$

로 표현할 수 있습니다.

Crash Fault가 존재하고 정상 프로세스가 과반수인 비동기 Message Passing 환경에서 이정도의 정보로 Consensus를 해결할 수 있으며, 더 나아가 Consensus를 해결할 수 있는 어떤 Failure Detector가 주어진다면 그 Detector를 이용하여 $\Omega$를 구현할 수 있다는 것이 CHT의 핵심적인 결과입니다. 원 논문의 weakest 결과는 eventually weak detector $\Diamond W$로도 표현되며 $\Omega$와의 관계는 다음 글에서 자세히 살펴볼 예정입니다.

FLP가 어떠한 정보도 추가하지 않은 비동기 시스템에서 Consensus의 한계를 보였다면, CHT에서는 그 한계를 넘기 위해 필요한 정보의 최소 수준에 대해 다룬다고 생각할 수 있습니다. 다음 글에서는 CHT 논문을 살펴보려고 합니다.

## 참고한 논문

- Fischer, Lynch, Paterson. [Impossibility of Distributed Consensus with One Faulty Process](https://systems.cs.columbia.edu/ds2-class/papers/fisher-flp.pdf). JACM, 1985.
- Dwork, Lynch, Stockmeyer. [Consensus in the Presence of Partial Synchrony](https://doi.org/10.1145/42282.42283). JACM, 1988.
- Chandra, Toueg. [Unreliable Failure Detectors for Reliable Distributed Systems](https://www.cs.cornell.edu/info/people/sam/FDpapers.html). JACM, 1996.
- Chandra, Hadzilacos, Toueg. [The Weakest Failure Detector for Solving Consensus](https://doi.org/10.1145/234533.234549). JACM, 1996.
- [Dijkstra Prize 수상작 목록](https://www.disc-conference.org/wp/dijkstra-prize/)
